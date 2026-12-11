import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import glob from "fast-glob";

import { NannyError } from "../lib/errors.js";
import {
  createPackageGlob,
  resolvePackagesDir,
  toPosixRelative,
} from "../lib/package-paths.js";
import { findWireitProblems } from "../lib/wireit.js";
import {
  buildPackage,
  parseKeyList,
  resolveKeysToPreserve,
} from "./generate-package.js";
import { runMergeVscodeConfig } from "./merge-vscode-config.js";
import {
  collectScriptsAndWireit,
  collectUsedDeps,
  computeVersionDrift,
  findChangedScripts,
  findChangedWireit,
  findDuplicateKeys,
  findMissingFromPackages,
  loadJson,
  loadJsonc,
  type PackageJson,
} from "./update-package.js";

type Options = {
  verbose: boolean;
  help: boolean;
  packagesDir: string;
  keysToPreserve: string[];
};

type JsonDiff = {
  removed: string[];
  added: string[];
  changed: Array<{ path: string; from: unknown; to: unknown }>;
};

export async function runCheck(opts: {
  cwd: string;
  verbose: boolean;
  argv: string[];
}): Promise<void> {
  const options = await parseArgs(opts.argv, opts.cwd, opts.verbose);

  if (options.help) {
    printHelp();
    throw new NannyError("help", 0);
  }

  let critical = false;

  header("Package fragments");
  critical =
    (await checkPackageFragments(opts.cwd, options.packagesDir)) || critical;

  const generated = await generatePackage(
    opts.cwd,
    options.packagesDir,
    options.keysToPreserve,
  );

  header("Generated output");
  critical = checkGeneratedOutput(opts.cwd, generated) || critical;

  header("Wireit graph");
  critical = checkWireitGraph(generated) || critical;

  header("VS Code settings");
  critical = (await checkVscodeSettings(opts.cwd)) || critical;

  header("Generated files");
  critical = checkUncommittedGeneratedFiles(opts.cwd) || critical;

  console.log("");
  if (critical) {
    throw new NannyError(
      "nanny check found issues that need attention. See above for details.",
      1,
    );
  }
  console.log("✔ No issues found.");
}

async function checkPackageFragments(
  cwd: string,
  packagesDir: string,
): Promise<boolean> {
  const rootPkgAbs = path.resolve(cwd, "package.json");
  if (!fs.existsSync(rootPkgAbs)) {
    console.log("- Skipped: no package.json found.");
    return false;
  }

  const packageJsoncGlob = createPackageGlob(cwd, packagesDir, "**/*.jsonc");
  const packageDisplayPath = toPosixRelative(cwd, packagesDir);
  const jsoncFiles = await glob(packageJsoncGlob, {
    dot: false,
    cwd,
    absolute: false,
  });

  if (jsoncFiles.length === 0) {
    console.log(
      `- Skipped: no package fragments found under ${packageDisplayPath}.`,
    );
    return false;
  }

  const rootPkg = loadJson<PackageJson>(rootPkgAbs);
  const absoluteFiles = jsoncFiles.map((f) => path.resolve(cwd, f));

  let critical = false;

  const drifted: Array<{
    file: string;
    name: string;
    from: string;
    to: string;
  }> = [];
  for (const file of absoluteFiles) {
    const json = loadJsonc<PackageJson>(file);
    for (const d of computeVersionDrift(json, rootPkg)) {
      drifted.push({ file, ...d });
    }
  }

  if (drifted.length > 0) {
    critical = true;
    console.log(
      "- Dependency versions out of sync with package.json (run `nanny update-package`):",
    );
    for (const d of drifted) {
      console.log(
        `  - ${d.name}: ${d.from} -> ${d.to} in ${path.relative(cwd, d.file)}`,
      );
    }
  } else {
    console.log("- Dependency versions in sync.");
  }

  const usedDeps = collectUsedDeps(absoluteFiles);
  const unused: string[] = [];
  for (const section of ["dependencies", "devDependencies"] as const) {
    const deps = rootPkg[section];
    if (!deps) continue;
    for (const name of Object.keys(deps)) {
      if (!usedDeps.has(name)) unused.push(name);
    }
  }
  if (unused.length > 0) {
    console.log(
      `- Unused root dependencies (not referenced in any fragment): ${unused.sort().join(", ")}`,
    );
  }

  const { perFileScripts, perFileWireit } =
    collectScriptsAndWireit(absoluteFiles);

  const scriptsMissing = findMissingFromPackages(
    rootPkg.scripts,
    perFileScripts.map(({ file, scripts }) => ({ file, map: scripts })),
  );
  const wireitMissing = findMissingFromPackages(
    rootPkg.wireit,
    perFileWireit.map(({ file, wireit }) => ({ file, map: wireit })),
  );
  const scriptsChanged = findChangedScripts(rootPkg.scripts, perFileScripts);
  const wireitChanged = findChangedWireit(rootPkg.wireit, perFileWireit);
  const scriptDupes = findDuplicateKeys(
    perFileScripts.map(({ file, scripts }) => ({ file, map: scripts })),
  );
  const wireitDupes = findDuplicateKeys(
    perFileWireit.map(({ file, wireit }) => ({ file, map: wireit })),
  );

  const scriptIssues =
    scriptsMissing.length + scriptsChanged.length + scriptDupes.length;
  const wireitIssues =
    wireitMissing.length + wireitChanged.length + wireitDupes.length;

  if (scriptIssues > 0) {
    critical = true;
    console.log(
      `- Scripts out of sync (run \`nanny update-package\` for details): ${scriptIssues} issue(s).`,
    );
  } else {
    console.log("- Scripts in sync.");
  }

  if (wireitIssues > 0) {
    critical = true;
    console.log(
      `- Wireit config out of sync (run \`nanny update-package\` for details): ${wireitIssues} issue(s).`,
    );
  } else {
    console.log("- Wireit config in sync.");
  }

  return critical;
}

type Generated =
  | { ok: true; pkg: Record<string, unknown> }
  | { ok: false; skip: string };

/**
 * Builds the output that `generate-package` would write, without writing it.
 *
 * @returns The merged package, or the reason why there is nothing to build.
 */
async function generatePackage(
  cwd: string,
  packagesDir: string,
  keysToPreserve: string[],
): Promise<Generated> {
  const rootPkgAbs = path.resolve(cwd, "package.json");
  if (!fs.existsSync(rootPkgAbs)) {
    return { ok: false, skip: "- Skipped: no package.json found." };
  }

  const configPaths = await glob(
    createPackageGlob(cwd, packagesDir, "**/*.jsonc"),
    { absolute: true, cwd },
  );
  if (configPaths.length === 0) {
    return {
      ok: false,
      skip: `- Skipped: no package fragments found under ${toPosixRelative(cwd, packagesDir)}.`,
    };
  }

  return {
    ok: true,
    pkg: buildPackage({ pkgPath: rootPkgAbs, configPaths, keysToPreserve }),
  };
}

/**
 * Compares `package.json` with the output that `generate-package` would write.
 * Key order in objects is ignored; array order is not.
 *
 * @returns `true` when `generate-package` would change the content of `package.json`.
 */
function checkGeneratedOutput(cwd: string, generated: Generated): boolean {
  if (!generated.ok) {
    console.log(generated.skip);
    return false;
  }

  const rootPkgAbs = path.resolve(cwd, "package.json");
  const diff: JsonDiff = { removed: [], added: [], changed: [] };
  diffJson(
    loadJson<Record<string, unknown>>(rootPkgAbs),
    generated.pkg,
    [],
    diff,
  );

  const total = diff.removed.length + diff.added.length + diff.changed.length;
  if (total === 0) {
    console.log("- package.json matches the generate-package output.");
    return false;
  }

  console.log(
    `- package.json does not match the generate-package output: ${total} difference(s).`,
  );
  for (const key of diff.removed) {
    console.log(`  - only in package.json (would be removed): ${key}`);
  }
  for (const key of diff.added) {
    console.log(`  - only in fragments (would be added): ${key}`);
  }
  for (const { path: key, from, to } of diff.changed) {
    const values =
      isPrimitive(from) && isPrimitive(to)
        ? ` (${JSON.stringify(from)} -> ${JSON.stringify(to)})`
        : "";
    console.log(`  - changed: ${key}${values}`);
  }
  return true;
}

/**
 * Validates the wireit configuration of the `generate-package` output.
 *
 * @returns `true` when wireit would reject the configuration.
 */
function checkWireitGraph(generated: Generated): boolean {
  if (!generated.ok) {
    console.log(generated.skip);
    return false;
  }
  if (!("wireit" in generated.pkg)) {
    console.log("- Skipped: no wireit section in the generated package.json.");
    return false;
  }

  const { errors, warnings } = findWireitProblems(generated.pkg);
  for (const warning of warnings) console.log(`- Warning: ${warning}`);
  if (errors.length === 0) {
    console.log("- Wireit graph is valid.");
    return false;
  }

  console.log(`- Wireit graph has ${errors.length} problem(s):`);
  for (const error of errors) console.log(`  - ${error}`);
  return true;
}

function diffJson(
  current: unknown,
  generated: unknown,
  keyPath: string[],
  out: JsonDiff,
): void {
  if (isPlainObject(current) && isPlainObject(generated)) {
    for (const key of Object.keys(current)) {
      if (!(key in generated)) out.removed.push(formatPath([...keyPath, key]));
    }
    for (const key of Object.keys(generated)) {
      if (!(key in current)) {
        out.added.push(formatPath([...keyPath, key]));
      } else {
        diffJson(current[key], generated[key], [...keyPath, key], out);
      }
    }
    return;
  }

  if (!isDeepEqual(current, generated)) {
    out.changed.push({
      path: formatPath(keyPath),
      from: current,
      to: generated,
    });
  }
}

function isDeepEqual(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => isDeepEqual(v, b[i]));
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a);
    return (
      keys.length === Object.keys(b).length &&
      keys.every((k) => k in b && isDeepEqual(a[k], b[k]))
    );
  }
  return a === b;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isPrimitive(v: unknown): boolean {
  return v === null || typeof v !== "object";
}

function formatPath(keyPath: string[]): string {
  return keyPath.length === 0 ? "(root)" : keyPath.join(".");
}

async function checkVscodeSettings(cwd: string): Promise<boolean> {
  const basePath = path.resolve(cwd, ".vscode/settings.base.jsonc");
  if (!fs.existsSync(basePath)) {
    console.log("- Skipped: no .vscode/settings.base.jsonc found.");
    return false;
  }

  try {
    await runMergeVscodeConfig({ cwd, verbose: false, argv: ["--check"] });
    console.log("- .vscode/settings.json is in sync.");
    return false;
  } catch (e: unknown) {
    if (e instanceof NannyError) {
      console.log(
        `- .vscode/settings.json is out of date (run \`nanny merge-vscode-config\`): ${e.message}`,
      );
      return true;
    }
    throw e;
  }
}

function checkUncommittedGeneratedFiles(cwd: string): boolean {
  let inGitRepo = true;
  try {
    execFileSync("git", ["rev-parse", "--show-toplevel"], {
      cwd,
      stdio: ["ignore", "ignore", "ignore"],
    });
  } catch {
    inGitRepo = false;
  }

  if (!inGitRepo) {
    console.log("- Skipped: not inside a git repository.");
    return false;
  }

  const candidates = ["package.json", ".vscode/settings.json"];
  const dirty: string[] = [];

  for (const rel of candidates) {
    const abs = path.resolve(cwd, rel);
    if (!fs.existsSync(abs)) continue;

    let status: string;
    try {
      status = execFileSync("git", ["status", "--porcelain", "--", rel], {
        cwd,
        encoding: "utf8",
      });
    } catch {
      continue;
    }

    if (status.trim().length > 0) dirty.push(rel);
  }

  if (dirty.length > 0) {
    console.log(
      `- Uncommitted changes in generated files: ${dirty.join(", ")}`,
    );
    return true;
  }

  console.log("- No uncommitted changes in generated files.");
  return false;
}

function printHelp(): void {
  console.log(
    [
      "Usage:",
      "  nanny check [options]",
      "",
      "Options:",
      "  --packages-dir <path>  Package fragments directory (default: NANNY_PACKAGES_DIR, .env, local/repo config, or src/packages)",
      "  --keys <list>          Keys generate-package preserves from package.json (replaces the default list)",
      "  --add-keys <list>      Keys to add to the preserve list (extends --keys or the default)",
      "  --verbose              More logs",
      "  --help                 Show help for this command",
      "",
      "What it does (read-only, makes no changes):",
      "  1) Checks package fragment versions/scripts/wireit are in sync with package.json",
      "  2) Checks package.json matches what generate-package would write (key order ignored)",
      "  3) Checks the wireit scripts and dependencies of the generated package.json",
      "  4) Checks .vscode/settings.json is in sync with .vscode/settings.base.jsonc, if present",
      "  5) Checks for uncommitted changes in generated files (package.json, .vscode/settings.json)",
      "",
      "Exits non-zero only if actionable issues are found.",
      "",
    ].join("\n"),
  );
}

async function parseArgs(
  argv: string[],
  cwd: string,
  globalVerbose: boolean,
): Promise<Options> {
  let packagesDirOverride: string | undefined;
  let keys: string[] | undefined;
  let addKeys: string[] | undefined;
  const o: Options = {
    verbose: globalVerbose,
    help: false,
    packagesDir: "",
    keysToPreserve: [],
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    switch (arg) {
      case "--help":
        o.help = true;
        break;
      case "--verbose":
        o.verbose = true;
        break;
      case "--packages-dir": {
        const value = argv[index + 1];
        if (typeof value !== "string" || value.length === 0) {
          throw new NannyError("Missing value for --packages-dir", 1);
        }
        packagesDirOverride = value;
        index += 1;
        break;
      }
      case "--keys":
      case "--add-keys": {
        const value = argv[index + 1];
        if (typeof value !== "string" || value.length === 0) {
          throw new NannyError(`Missing value for ${arg}`, 1);
        }
        if (arg === "--keys") keys = parseKeyList(value);
        else addKeys = parseKeyList(value);
        index += 1;
        break;
      }
      default:
        throw new NannyError(`Unknown argument: ${String(arg)}`, 1);
    }
  }

  o.keysToPreserve = resolveKeysToPreserve(keys, addKeys);
  o.packagesDir = await resolvePackagesDir(cwd, packagesDirOverride);
  return o;
}

function header(text: string): void {
  console.log(`\n${text}`);
}
