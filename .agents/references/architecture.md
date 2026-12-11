# Architecture

Read this reference when you change command behaviour, flag parsing, configuration loading, or the package fragment commands.

## Request flow

`src/cli.ts` parses `process.argv`, extracts the global flags (`--cwd`, `--verbose`) with `stripGlobalFlags`, `getFlagValue`, and `hasFlag` from `src/lib/args.ts`, and then dispatches to one of six command handlers in `src/commands/`: `package-init`, `generate-package`, `update-package`, `merge-vscode-config`, `check`, and `editorconfig`.

Each command handler parses its own remaining argv in a manual `switch` loop. An unknown argument or a missing flag value throws `NannyError` with exit code 1. There is no third-party CLI framework.

## Library modules

| File | Purpose |
| --- | --- |
| `src/lib/args.ts` | Global argv helpers; defines the `GlobalOptions` type |
| `src/lib/config.ts` | `loadNannyConfig` with c12; `parseJsoncObject` with confbox |
| `src/lib/errors.ts` | `NannyError` (carries `exitCode`); `formatError` |
| `src/lib/package-paths.ts` | `resolvePackagesDir`, `createPackageGlob`, path utilities |
| `src/lib/wireit.ts` | `findWireitProblems`: validates the `scripts` and `wireit` sections like wireit does |

## Configuration precedence

`packagesDir` resolves in this order:

1. `--packages-dir` CLI flag
2. `NANNY_PACKAGES_DIR` environment variable
3. `NANNY_PACKAGES_DIR` in a `.env` file in the cwd (gitignored; read with `util.parseEnv`, `process.env` is not changed)
4. `nanny.config.local.jsonc` in the cwd (gitignored, per-machine override)
5. c12-loaded config file (for example `nanny.config.jsonc`, `.nannyrc`, `package.json#nanny`), repo-local and committed
6. Default: `src/packages`

## Package fragment commands

`package-init`, `generate-package`, `update-package`, and `check` operate on a directory of JSONC fragment files:

* `legacy/starter.jsonc` holds `scripts`, `dependencies`, and `devDependencies`.
* `system/default.jsonc` holds all other `package.json` metadata fields.
* More `**/*.jsonc` files can be added. `generate-package` deep-merges them all, and `update-package` and `check` audit them all.

`buildPackage()` in `src/commands/generate-package.ts` does the merge. It keeps a fixed set of keys from the root `package.json` (`name`, `version`, `author`, `repository`, and others; `--keys` and `--add-keys` change the set) and removes a top-level `notes` key. `check` uses the same function to compare `package.json` with the generated output and to validate its wireit graph.
