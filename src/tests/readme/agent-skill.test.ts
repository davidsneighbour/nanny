import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

import { exists, readJson, readText, repoRoot, section } from "../helpers.js";

const SKILL_DIR = path.join(repoRoot, "skills/nanny");

type PackFile = { path: string };
type PackResult = { files: PackFile[] };

/** Returns the frontmatter block of a SKILL.md file, without the `---` lines. */
function frontmatterOf(skill: string): string {
  return /^---\n([\s\S]*?)\n---\n/.exec(skill)?.[1] ?? "";
}

/**
 * Returns the `description` value. Supports a plain value on one line and a
 * folded block (`description: >`) with indented lines.
 */
function descriptionOf(frontmatter: string): string {
  const folded = /^description: >-?\n((?: {2}.*\n?)+)/m.exec(frontmatter);
  if (folded?.[1]) {
    return folded[1]
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .join(" ");
  }
  return /^description: (.+)$/m.exec(frontmatter)?.[1]?.trim() ?? "";
}

/** Lists the paths that `npm pack` puts into the package, without building it. */
function packedFiles(): string[] {
  const result = spawnSync(
    "npm",
    ["pack", "--dry-run", "--json", "--ignore-scripts"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
  // npm 11 and older print an array; npm 12 prints an object keyed by package name.
  const parsed = JSON.parse(result.stdout) as
    | PackResult[]
    | Record<string, PackResult>;
  const pack = Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0];
  assert.ok(pack, "npm pack returned no package");
  return pack.files.map((file) => file.path);
}

describe("README: Agent skill", () => {
  const skill = readText(SKILL_DIR, "SKILL.md");
  const frontmatter = frontmatterOf(skill);
  const readme = readText(repoRoot, "README.md");
  const readmeSection = section(readme, "## Agent skill", "## Tests");

  it("ships the skill at skills/nanny/SKILL.md with the name `nanny`", () => {
    assert.match(frontmatter, /^name: nanny$/m);
    assert.match(frontmatter, /^description: /m);
  });

  it("has a description that names the package and fits the Agent Skills limit", () => {
    const description = descriptionOf(frontmatter);
    assert.ok(description.length > 0);
    assert.ok(description.length <= 1024, `${description.length} characters`);
    assert.match(description, /@davidsneighbour\/nanny/);
  });

  it("is the helper skill of this package (`metadata.package`)", () => {
    const { name } = readJson(repoRoot, "package.json") as { name: string };
    assert.match(frontmatter, new RegExp(`^ {2}package: "${name}"$`, "m"));
  });

  it("installs with `npx skills add davidsneighbour/nanny`, because it is the only skill", () => {
    assert.match(readmeSection, /^npx skills add davidsneighbour\/nanny$/m);
    const skillsRoot = path.join(repoRoot, "skills");
    const skills = readdirSync(skillsRoot, { withFileTypes: true }).filter(
      (entry) =>
        entry.isDirectory() &&
        exists(path.join(skillsRoot, entry.name), "SKILL.md"),
    );
    assert.deepEqual(
      skills.map((entry) => entry.name),
      ["nanny"],
    );
  });

  it("is included in the npm package for `npx skills sync`, without the scratch folder", () => {
    const files = packedFiles();
    assert.ok(files.includes("skills/nanny/SKILL.md"));
    const references = new Set(skill.match(/references\/[\w-]+\.md/g) ?? []);
    for (const reference of references) {
      assert.ok(
        files.includes(`skills/nanny/${reference}`),
        `missing ${reference} in the package`,
      );
    }
    assert.deepEqual(
      files.filter((file) => file.includes("/scratch/")),
      [],
    );
    assert.match(readmeSection, /^npx skills sync /m);
  });

  it("routes changes to references/*.md procedures that all exist", () => {
    const references = new Set(skill.match(/references\/[\w-]+\.md/g) ?? []);
    assert.ok(references.size > 0);
    for (const reference of references) {
      assert.ok(exists(SKILL_DIR, reference), `missing ${reference}`);
    }
  });

  it("finishes with `nanny generate-package` and `nanny check`", () => {
    const finalise = readText(SKILL_DIR, "references/finalise-package-json.md");
    assert.match(finalise, /nanny generate-package/);
    assert.match(finalise, /nanny check/);
  });
});

describe("README: Tests", () => {
  it("`npm run test:package-init` exists", () => {
    const { scripts } = readJson(repoRoot, "package.json") as {
      scripts: Record<string, string>;
    };
    assert.ok(scripts["test:package-init"]);
  });
});
