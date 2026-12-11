/**
 * Validation of the wireit configuration in a `package.json` object.
 *
 * The rules follow the errors that wireit itself reports (see the wireit
 * README and the configuration checks in the google/wireit source). Cross-package dependencies
 * (they start with ".") are not checked.
 */

type JsonObject = Record<string, unknown>;

export type WireitProblems = { errors: string[]; warnings: string[] };

/** Script commands that make npm run hand a script to wireit. */
const WIREIT_COMMAND =
  /^(wireit|yarn run -TB wireit|(\.\.\/)+node_modules\/\.bin\/wireit)$/;

/**
 * Finds problems in the `scripts` and `wireit` sections of a package object.
 *
 * `errors` are problems that make wireit refuse to run. `warnings` are
 * problems that wireit reports as a warning only.
 *
 * @param pkg - The package object, for example the merged `generate-package` output.
 * @returns One message for each problem. Both lists are empty when there is no problem.
 */
export function findWireitProblems(pkg: JsonObject): WireitProblems {
  const scripts = asStringMap(pkg["scripts"]);
  const wireit = isPlainObject(pkg["wireit"]) ? pkg["wireit"] : {};
  const problems: string[] = [];
  const warnings: string[] = [];

  for (const [name, command] of Object.entries(scripts)) {
    if (WIREIT_COMMAND.test(command) && !(name in wireit)) {
      problems.push(
        `script "${name}" runs wireit, but the wireit section has no "${name}" entry`,
      );
    }
  }

  const graph = new Map<string, string[]>();
  for (const [name, config] of Object.entries(wireit)) {
    if (name in scripts && !WIREIT_COMMAND.test(scripts[name] ?? "")) {
      warnings.push(
        `wireit entry "${name}" exists, but script "${name}" is not "wireit"`,
      );
    }
    if (!isPlainObject(config)) {
      problems.push(`wireit entry "${name}" is not an object`);
      continue;
    }

    const local: string[] = [];
    const seen = new Set<string>();
    const dependencies = config["dependencies"] ?? [];
    if (!Array.isArray(dependencies)) {
      problems.push(`wireit entry "${name}": dependencies is not an array`);
      continue;
    }
    for (const dependency of dependencies) {
      const target = dependencyName(dependency);
      if (target === undefined) {
        problems.push(
          `wireit entry "${name}": dependency ${JSON.stringify(dependency)} is not a script name or an object with a "script" name`,
        );
        continue;
      }
      if (seen.has(target)) {
        problems.push(
          `wireit entry "${name}": dependency "${target}" is listed more than once`,
        );
        continue;
      }
      seen.add(target);
      if (target.startsWith(".")) continue;
      if (!(target in scripts) && !(target in wireit)) {
        problems.push(
          `wireit entry "${name}": dependency "${target}" is not a script in this package`,
        );
        continue;
      }
      local.push(target);
    }
    graph.set(name, local);
  }

  for (const cycle of findCycles(graph)) {
    problems.push(`dependency cycle: ${cycle.join(" -> ")}`);
  }

  return { errors: problems, warnings };
}

function dependencyName(dependency: unknown): string | undefined {
  if (typeof dependency === "string" && dependency.length > 0) {
    return dependency;
  }
  if (isPlainObject(dependency)) {
    const script = dependency["script"];
    if (typeof script === "string" && script.length > 0) return script;
  }
  return undefined;
}

/** Returns each cycle once, as the path from its first node back to that node. */
function findCycles(graph: Map<string, string[]>): string[][] {
  const cycles: string[][] = [];
  const done = new Set<string>();
  const stack: string[] = [];
  const onStack = new Set<string>();

  const visit = (node: string): void => {
    if (onStack.has(node)) {
      cycles.push([...stack.slice(stack.indexOf(node)), node]);
      return;
    }
    if (done.has(node)) return;
    stack.push(node);
    onStack.add(node);
    for (const next of graph.get(node) ?? []) visit(next);
    stack.pop();
    onStack.delete(node);
    done.add(node);
  };

  for (const node of [...graph.keys()].sort()) visit(node);
  return cycles;
}

function asStringMap(value: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!isPlainObject(value)) return out;
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string") out[key] = entry;
  }
  return out;
}

function isPlainObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
