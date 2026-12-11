import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  commitAll,
  createProject,
  fixturePackage,
  type RunResult,
  runNanny,
  section,
  snapshot,
  writeFile,
} from "../helpers.js";

const BASE = ".vscode/settings.base.jsonc";
const FRAGMENT = "src/packages/legacy/starter.jsonc";

/** A project where every check passes: fragments from package-init, settings in sync, all committed. */
function cleanProject(
  options: { git?: boolean; vscode?: boolean; packagesDir?: string } = {},
): string {
  const project = createProject({
    "package.json": {
      ...fixturePackage,
      wireit: { build: { command: "tsc" } },
    },
  });
  const dirArgs = options.packagesDir
    ? ["--packages-dir", options.packagesDir]
    : [];
  assert.equal(
    runNanny(["package-init", ...dirArgs], { cwd: project }).status,
    0,
  );
  if (options.vscode !== false) {
    writeFile(project, BASE, { "editor.tabSize": 2 });
    assert.equal(runNanny(["merge-vscode-config"], { cwd: project }).status, 0);
  }
  if (options.git !== false) commitAll(project);
  return project;
}

function check(project: string, args: string[] = []): RunResult {
  return runNanny(["check", ...args], { cwd: project });
}

describe("README: check", () => {
  it("exits 0 when no issues are found", () => {
    const result = check(cleanProject());
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /No issues found/);
  });

  it("makes no changes, also when it finds issues", () => {
    const project = cleanProject();
    writeFile(project, FRAGMENT, {
      dependencies: { "dep-a": "0.0.1" },
      scripts: { build: "other" },
    });
    writeFile(project, BASE, { "editor.tabSize": 8 });
    const before = snapshot(project);

    const result = check(project);

    assert.notEqual(result.status, 0);
    assert.deepEqual(snapshot(project), before);
  });

  describe("package fragments", () => {
    it("reports dependency versions out of sync with package.json", () => {
      const project = cleanProject();
      writeFile(project, FRAGMENT, {
        ...fixturePackage,
        dependencies: { "dep-a": "0.0.1" },
      });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(result.stdout, /dep-a: 0\.0\.1 -> 1\.0\.0/);
    });

    it("reports scripts out of sync with package.json", () => {
      const project = cleanProject();
      const { scripts: _s, ...rest } = fixturePackage;
      writeFile(project, FRAGMENT, {
        ...rest,
        scripts: { build: "tsc -b", test: "node --test" },
      });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(result.stdout, /Scripts out of sync/);
    });

    it("reports wireit config out of sync with package.json", () => {
      const project = cleanProject();
      writeFile(project, "src/packages/system/wireit.jsonc", {
        wireit: { build: { command: "tsc -b" } },
      });
      commitAll(project);
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(result.stdout, /Wireit config out of sync/);
    });

    it("is skipped when no fragments are found", () => {
      const project = createProject({ "package.json": fixturePackage });
      const result = check(project);
      assert.equal(result.status, 0, result.stdout);
      assert.match(
        section(result.stdout, "Package fragments", "Generated output"),
        /Skipped: no package fragments found/,
      );
    });
  });

  describe("generated output", () => {
    const root = { ...fixturePackage, wireit: { build: { command: "tsc" } } };

    it("reports keys in package.json that generate-package would remove", () => {
      const project = cleanProject();
      writeFile(project, "package.json", {
        ...root,
        overrides: { "gray-matter": { "js-yaml": "3.15.2" } },
      });
      commitAll(project);
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(
        result.stdout,
        /only in package\.json \(would be removed\): overrides/,
      );
    });

    it("reports values that generate-package would change", () => {
      const project = cleanProject();
      writeFile(project, "src/packages/system/overrides.jsonc", {
        overrides: { "gray-matter": { "js-yaml": "3.15.1" } },
      });
      writeFile(project, "package.json", {
        ...root,
        overrides: { "gray-matter": { "js-yaml": "3.15.2" } },
      });
      commitAll(project);
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(
        result.stdout,
        /changed: overrides\.gray-matter\.js-yaml \("3\.15\.2" -> "3\.15\.1"\)/,
      );
    });

    it("reports keys in fragments that are not in package.json yet", () => {
      const project = cleanProject();
      writeFile(project, "src/packages/system/files.jsonc", {
        files: ["dist"],
      });
      commitAll(project);
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(
        result.stdout,
        /only in fragments \(would be added\): files/,
      );
    });

    it("ignores key order", () => {
      const project = cleanProject();
      const reversed = Object.fromEntries(Object.entries(root).reverse());
      writeFile(project, "package.json", reversed);
      commitAll(project);
      const result = check(project);
      assert.equal(result.status, 0, result.stdout);
      assert.match(
        result.stdout,
        /package\.json matches the generate-package output/,
      );
    });

    it("accepts --keys and --add-keys like generate-package", () => {
      const project = cleanProject();
      writeFile(project, "package.json", { ...root, workspaces: ["a"] });
      commitAll(project);

      const without = check(project);
      assert.notEqual(without.status, 0);
      assert.match(without.stdout, /would be removed\): workspaces/);

      const withAddKeys = check(project, ["--add-keys", "workspaces"]);
      assert.equal(withAddKeys.status, 0, withAddKeys.stdout);

      const withKeys = check(project, [
        "--keys",
        "name,description,version,license,type,workspaces",
      ]);
      assert.equal(withKeys.status, 0, withKeys.stdout);
    });

    it("is skipped when no fragments are found", () => {
      const project = createProject({ "package.json": fixturePackage });
      const result = check(project);
      assert.equal(result.status, 0, result.stdout);
      assert.match(
        section(result.stdout, "Generated output", "Wireit graph"),
        /Skipped: no package fragments found/,
      );
    });
  });

  describe("wireit graph", () => {
    /** A clean project with extra fragments, regenerated and committed. */
    function wireitProject(fragments: Record<string, unknown>): string {
      const project = cleanProject({ git: false });
      for (const [file, content] of Object.entries(fragments)) {
        writeFile(project, `src/packages/${file}`, content);
      }
      assert.equal(runNanny(["generate-package"], { cwd: project }).status, 0);
      commitAll(project);
      return project;
    }

    function graph(result: RunResult): string {
      return section(result.stdout, "Wireit graph", "VS Code settings");
    }

    it("accepts dependencies across fragments, plain scripts, wireit-only scripts, and other packages", () => {
      const project = wireitProject({
        "site/build.jsonc": {
          scripts: { compile: "wireit" },
          wireit: {
            compile: { command: "tsc", dependencies: ["prepare-dir"] },
            "prepare-dir": { command: "mkdir -p out" },
          },
        },
        "test/test.jsonc": {
          scripts: { check: "wireit" },
          wireit: {
            check: {
              command: "node --test",
              dependencies: [
                "compile",
                { script: "test", cascade: false },
                "../other:build",
              ],
            },
          },
        },
      });
      const result = check(project);
      assert.equal(result.status, 0, result.stdout);
      assert.match(graph(result), /Wireit graph is valid/);
    });

    it("reports a script that runs wireit without a wireit entry", () => {
      const project = wireitProject({
        "site/build.jsonc": { scripts: { compile: "wireit" } },
      });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(
        graph(result),
        /script "compile" runs wireit, but the wireit section has no "compile" entry/,
      );
    });

    it("warns about a wireit entry whose script is not wireit, without failing", () => {
      const project = wireitProject({
        "site/build.jsonc": {
          scripts: { compile: "tsc" },
          wireit: { compile: { command: "tsc" } },
        },
      });
      const result = check(project);
      assert.equal(result.status, 0, result.stdout);
      assert.match(
        graph(result),
        /Warning: wireit entry "compile" exists, but script "compile" is not "wireit"/,
      );
    });

    it("reports a dependency on a script that does not exist", () => {
      const project = wireitProject({
        "site/build.jsonc": {
          scripts: { compile: "wireit" },
          wireit: { compile: { command: "tsc", dependencies: ["missing"] } },
        },
      });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(
        graph(result),
        /dependency "missing" is not a script in this package/,
      );
    });

    it("reports a dependency that is listed twice", () => {
      const project = wireitProject({
        "site/build.jsonc": {
          scripts: { compile: "wireit" },
          wireit: {
            compile: { command: "tsc", dependencies: ["build", "build"] },
          },
        },
      });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(
        graph(result),
        /dependency "build" is listed more than once/,
      );
    });

    it("reports dependency cycles", () => {
      const project = wireitProject({
        "site/a.jsonc": {
          scripts: { a: "wireit" },
          wireit: { a: { command: "true", dependencies: ["b"] } },
        },
        "site/b.jsonc": {
          scripts: { b: "wireit" },
          wireit: { b: { command: "true", dependencies: ["a"] } },
        },
      });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(graph(result), /dependency cycle: a -> b -> a/);
    });

    it("is skipped when the generated package.json has no wireit section", () => {
      const project = createProject({ "package.json": fixturePackage });
      assert.equal(runNanny(["package-init"], { cwd: project }).status, 0);
      const result = check(project);
      assert.equal(result.status, 0, result.stdout);
      assert.match(graph(result), /Skipped: no wireit section/);
    });
  });

  describe("VS Code settings", () => {
    it("reports .vscode/settings.json out of sync with settings.base.jsonc", () => {
      const project = cleanProject();
      writeFile(project, BASE, { "editor.tabSize": 8 });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(result.stdout, /\.vscode\/settings\.json is out of date/);
    });

    it("is skipped when no base file is found", () => {
      const result = check(cleanProject({ vscode: false }));
      assert.equal(result.status, 0, result.stdout);
      assert.match(
        section(result.stdout, "VS Code settings", "Generated files"),
        /Skipped: no \.vscode\/settings\.base\.jsonc found/,
      );
    });
  });

  describe("generated files", () => {
    it("reports uncommitted changes in package.json", () => {
      const project = cleanProject();
      writeFile(project, "package.json", {
        ...fixturePackage,
        wireit: { build: { command: "tsc" } },
        private: true,
      });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(
        result.stdout,
        /Uncommitted changes in generated files: package\.json/,
      );
    });

    it("reports uncommitted changes in .vscode/settings.json", () => {
      const project = cleanProject({ vscode: false });
      writeFile(project, ".vscode/settings.json", { "editor.tabSize": 2 });
      const result = check(project);
      assert.notEqual(result.status, 0);
      assert.match(
        result.stdout,
        /Uncommitted changes in generated files: \.vscode\/settings\.json/,
      );
    });

    it("is skipped outside a git repository", () => {
      const result = check(cleanProject({ git: false }));
      assert.equal(result.status, 0, result.stdout);
      assert.match(
        section(result.stdout, "Generated files"),
        /Skipped: not inside a git repository/,
      );
    });
  });

  it("accepts --packages-dir (README example)", () => {
    const project = cleanProject({ packagesDir: "config/package-particles" });
    const withFlag = check(project, [
      "--packages-dir",
      "config/package-particles",
    ]);
    assert.equal(withFlag.status, 0, withFlag.stdout);
    assert.match(withFlag.stdout, /Dependency versions in sync/);

    const without = check(project);
    assert.match(
      without.stdout,
      /Skipped: no package fragments found under src\/packages/,
    );
  });

  it("accepts --verbose", () => {
    const result = check(cleanProject(), ["--verbose"]);
    assert.equal(result.status, 0, result.stdout);
  });
});
