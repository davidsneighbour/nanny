import fs from "node:fs";
import path from "node:path";
import glob from "fast-glob";

import { parseJsoncObject } from "../lib/config.js";
import { NannyError } from "../lib/errors.js";
import { createPackageGlob, resolvePackagesDir } from "../lib/package-paths.js";

type JsonObject = Record<string, unknown>;

type Options = {
  pkgPath: string;
  verbose: boolean;
  dryRun: boolean;
  keysToPreserve: string[];
  packagesDir: string;
};

export async function runGeneratePackage(opts: {
  cwd: string;
  verbose: boolean;
  argv: string[];
}): Promise<void> {
  const { cwd } = opts;
  const parsed = await parseArgs(opts.argv, cwd, opts.verbose);
  const packageGlob = createPackageGlob(cwd, parsed.packagesDir, "**/*.jsonc");

  const configPaths = glob.sync(packageGlob, {
    absolute: true,
    cwd,
  });

  if (parsed.verbose) {
    console.error(`> Using keys: ${parsed.keysToPreserve.join(", ")}`);
    console.error(`> Reading package.json from ${parsed.pkgPath}`);
    console.error(`> Reading package fragments from ${parsed.packagesDir}`);
  }

  if (!fs.existsSync(parsed.pkgPath)) {
    throw new NannyError(`package.json not found at ${parsed.pkgPath}`, 2);
  }

  const merged = buildPackage({
    pkgPath: parsed.pkgPath,
    configPaths,
    keysToPreserve: parsed.keysToPreserve,
    verbose: parsed.verbose,
  });

  const outputPath = path.resolve(cwd, "package.json");
  const output = `${JSON.stringify(merged, null, 2)}\n`;

  if (parsed.dryRun) {
    process.stdout.write(output);
    return;
  }

  fs.writeFileSync(outputPath, output, "utf8");
  console.log(`✔ Merged values written to ${outputPath}`);
}

/** The `package.json` keys that `generate-package` keeps when no `--keys` flag is given. */
export const DEFAULT_KEYS_TO_PRESERVE: readonly string[] = [
  "name",
  "description",
  "version",
  "author",
  "bugs",
  "engines",
  "homepage",
  "license",
  "private",
  "repository",
  "publishConfig",
  "type",
];

/**
 * Builds the `package.json` object that `generate-package` writes, without writing it.
 *
 * Keeps only `keysToPreserve` from the current `package.json`, deep-merges every
 * fragment over it in the given order, and removes a top-level `notes` key.
 *
 * @param options - Path of the current `package.json`, fragment paths in merge order, keys to keep, and verbosity.
 * @returns The merged package object.
 * @throws NannyError when a file cannot be read or parsed.
 */
export function buildPackage(options: {
  pkgPath: string;
  configPaths: readonly string[];
  keysToPreserve: readonly string[];
  verbose?: boolean;
}): JsonObject {
  const pkg = readJsonc(options.pkgPath);
  const merged = filterPackageJson(pkg, options.keysToPreserve);

  for (const cfgPath of options.configPaths) {
    if (options.verbose) console.error(`> Merging values from ${cfgPath}`);
    mergeDeep(merged, readJsonc(cfgPath));
  }

  if ("notes" in merged) {
    delete merged["notes"];
    if (options.verbose)
      console.error('> Removed "notes" from package.json structure.');
  }

  return merged;
}

/**
 * Splits a comma-separated `--keys` or `--add-keys` value into key names.
 *
 * @param value - The raw flag value.
 * @returns The trimmed, non-empty key names.
 */
export function parseKeyList(value: string): string[] {
  return value
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

/**
 * Applies `--keys` and `--add-keys` to the default preserve list.
 *
 * @param keys - The `--keys` value, which replaces the default list, if given.
 * @param addKeys - The `--add-keys` value, which extends the list, if given.
 * @returns The keys to preserve, without duplicates.
 */
export function resolveKeysToPreserve(
  keys: string[] | undefined,
  addKeys: string[] | undefined,
): string[] {
  const base = keys ?? [...DEFAULT_KEYS_TO_PRESERVE];
  return Array.from(new Set([...base, ...(addKeys ?? [])]));
}

function printHelp(): void {
  console.log(
    [
      "Usage:",
      "  nanny generate-package [options]",
      "",
      "Options:",
      "  --package <path>       Path to package.json (default: <cwd>/package.json)",
      "  --packages-dir <path>  Package fragments directory (default: NANNY_PACKAGES_DIR, .env, local/repo config, or src/packages)",
      "  --keys <list>          Comma-separated list of keys to preserve from package.json (replaces the default list)",
      "  --add-keys <list>      Comma-separated list of keys to add to the preserve list (extends --keys or the default)",
      "  --dry-run              Print merged JSON to stdout, do not write file",
      "  --verbose              More logs",
      "  --help                 Show help for this command",
      "",
      "Examples:",
      "  nanny generate-package",
      "  nanny generate-package --dry-run",
      "  nanny generate-package --packages-dir config/packages --dry-run",
      "  nanny generate-package --keys name,description,version",
      "  nanny generate-package --add-keys workspaces",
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
    dryRun: false,
    pkgPath: path.resolve(cwd, "package.json"),
    verbose: globalVerbose,
    keysToPreserve: [],
    packagesDir: "",
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];

    switch (a) {
      case "--help":
        printHelp();
        throw new NannyError("help", 0);
      case "--package": {
        const v = argv[i + 1];
        if (!v) throw new NannyError("Missing value for --package", 1);
        o.pkgPath = path.resolve(cwd, v);
        i++;
        break;
      }
      case "--packages-dir": {
        const v = argv[i + 1];
        if (!v) throw new NannyError("Missing value for --packages-dir", 1);
        packagesDirOverride = v;
        i++;
        break;
      }
      case "--verbose":
        o.verbose = true;
        break;
      case "--dry-run":
        o.dryRun = true;
        break;
      case "--keys": {
        const v = argv[i + 1];
        if (!v) throw new NannyError("Missing value for --keys", 1);
        keys = parseKeyList(v);
        i++;
        break;
      }
      case "--add-keys": {
        const v = argv[i + 1];
        if (!v) throw new NannyError("Missing value for --add-keys", 1);
        addKeys = parseKeyList(v);
        i++;
        break;
      }
      default:
        throw new NannyError(`Unknown argument: ${String(a)}`, 1);
    }
  }

  o.keysToPreserve = resolveKeysToPreserve(keys, addKeys);

  o.packagesDir = await resolvePackagesDir(cwd, packagesDirOverride);
  return o;
}

function readJsonc(filePath: string): JsonObject {
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return parseJsoncObject(filePath, raw);
  } catch (e: unknown) {
    if (e instanceof NannyError) {
      throw e;
    }

    const msg = e instanceof Error ? e.message : String(e);
    throw new NannyError(`Failed to read/parse ${filePath}: ${msg}`, 1);
  }
}

/**
 * Deep-merge source into target. Objects merge recursively; arrays and primitives overwrite.
 */
function mergeDeep(target: JsonObject, source: JsonObject): JsonObject {
  for (const key of Object.keys(source)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype")
      continue;

    const sv = source[key];
    const tv = target[key];

    if (isPlainObject(sv) && isPlainObject(tv)) {
      mergeDeep(tv, sv);
    } else {
      target[key] = sv;
    }
  }
  return target;
}

function filterPackageJson(
  pkg: JsonObject,
  keys: readonly string[],
): JsonObject {
  const filtered: JsonObject = {};
  for (const key of keys) {
    if (key in pkg) filtered[key] = pkg[key];
  }
  return filtered;
}

function isPlainObject(v: unknown): v is JsonObject {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
