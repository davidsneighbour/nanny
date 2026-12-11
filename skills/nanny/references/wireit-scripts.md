# Wireit scripts

Use this procedure to decide whether a script in a fragment is a plain npm script or a [wireit](https://github.com/google/wireit) node, and to write the wireit configuration.

Use it only when the project already uses wireit: `wireit` is in `devDependencies`, or a fragment has a `wireit` section. Do not add wireit to a project that does not use it, unless the user asks for it.

## How wireit fits into the fragments

* A wireit script has the value `"wireit"` in `scripts`, and its configuration in `wireit.<name>` (`command`, `dependencies`, `files`, `output`, `env`, `service`).
* Edit the `scripts` value and the `wireit` entry together, in the same fragment.
* `generate-package` merges all fragments into one flat `scripts` and one flat `wireit` object. A `dependencies` entry can name a script from another fragment, because wireit resolves dependencies by script name.
* An entry can exist only in `wireit`, without a `scripts` entry. Wireit can use such a script only as a dependency; nobody can run it directly. Use this for internal steps of a pipeline.
* A dependency can be a plain npm script. It does not need its own `wireit` entry.
* Dependencies that start with `.` point to a script in another package (`../other:build`).

## The core question

Does the script run more than one unit of work, where a later unit needs an earlier unit to finish first?

* No: it is a single command. Keep it as a plain script.
* Yes: it is a pipeline. Write it as a wireit dependency chain, not as a shell `&&` chain, and not as a script that calls `npm run` for one of several steps.

## Decision tree

1. **One command, no `&&`, no `npm run`, no precondition.** Keep it as a plain script, for example `"docs:api": "typedoc"`.
2. **Several commands joined with `&&`.** Make each command its own wireit node and chain them with `dependencies` in the same order. The original script name keeps the last step, or becomes an aggregator.

   ```jsonc
   // before
   "scripts": { "build": "tsc --noEmit && tsc && node prune.js" }

   // after
   "scripts": { "build": "wireit" },
   "wireit": {
     "build:typecheck": { "command": "tsc --noEmit" },
     "build:compile": { "command": "tsc", "dependencies": ["build:typecheck"] },
     "build": { "command": "node prune.js", "dependencies": ["build:compile"] }
   }
   ```

   The internal steps can stay wireit-only, or get a `scripts` entry with the value `"wireit"` if users must run them alone.
3. **A script that only runs another script** (`"foo": "npm run bar"`). Make it a dependency-only node without `command`: `"foo": { "dependencies": ["bar"] }`.
4. **An aggregator of independent scripts** (for example `run-p foo:*` or `npm-run-all`). Replace the glob with an explicit `dependencies` list of every script by name. Wireit runs independent dependencies in parallel. If nothing else uses the glob runner afterwards, remove it from the fragment's `devDependencies`.
5. **Ordered prerequisites plus a final call to a plain script.** Put the prerequisites in `dependencies` and the final call in `command`: `"check": { "command": "npm run check:scripts", "dependencies": ["build:typecheck"] }`. Wireit runs all dependencies before the command, so this keeps the `&&` order. Reuse an existing node (here `build:typecheck`) instead of defining the same command twice.

Splitting a chain gives wireit a graph and parallel runs. A node is skipped or cached only when it has `files` and `output` arrays. Without them it runs every time. Add `files` and `output` only when you know a step's inputs and outputs; an incomplete `files` list makes wireit skip a step that should run.

## Keep these as plain scripts

* **Watch, dev-server, and other long-running processes**, for example `"dev": "vite"`. Wireit expects a script to exit. Use `"service": true` only if you intend to adopt wireit's service mode and test the interactive behaviour.
* **One-off machine setup**, for example creating local certificates. There is nothing to cache, and commands that ask for `sudo` or a password do not work well under wireit's process handling.
* **A script passed as a quoted argument to another program**, for example `"deploy": "node timed-run.js --label \"npm run deploy\" -- npm run deploy:pipeline"`. This is one process; the embedded `npm run` text is data.
* **An environment-variable variant of a wireit script**, for example `"build:preview": "PREVIEW=1 npm run build"`. A `dependencies` entry cannot carry the variable, and wireit's `env` setting does not apply through dependencies. Keep the env-prefixed `npm run` call as the `command` of a wireit node, or keep a plain script.
* **Best-effort idioms with `|| true`**, for example `"fix": "tool a || true && tool b || true"`. The second command does not depend on the first one; splitting it would describe a pipeline that does not exist.

## Procedure

1. Find the fragment that owns the script (`grep -rn '"<name>"' src/packages/`).
2. Apply the decision tree to that script only.
3. Edit its `scripts` value and its `wireit` entry in the same fragment. Check that new node names do not exist in another fragment (`nanny update-package --verbose` reports duplicate `wireit` keys).
4. If a glob runner became unused, remove it with `references/remove-dependency.md`.
5. Run `references/finalise-package-json.md`. The "Wireit graph" section of `nanny check` reports a script that runs `wireit` without a `wireit` entry, a dependency on a missing script, a duplicate dependency, and a dependency cycle.
6. Run one or two changed scripts with `npm run <name>`, preferably cheap ones without side effects. Do not use `npx wireit`; wireit refuses to start that way.

## Return

* scripts converted, split, or kept plain, and why;
* new wireit nodes and their dependencies;
* fragments changed;
* tooling removed, if any;
* scripts run as a smoke test, and their result.
