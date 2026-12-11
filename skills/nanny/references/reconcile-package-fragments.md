# Reconcile package.json against the fragments

Use this procedure when `package.json` and `src/packages/**/*.jsonc` have
drifted apart — for example after someone hand-edited `package.json`, or
after `npm install` changed dependency versions — and the fragments must be
restored as the complete source of truth.

Drift can go in both directions. `package.json` can have entries that no fragment has, and a fragment can have stale entries that `package.json` no longer has. A stale fragment entry comes back on the next `generate-package` run.

Goal: every meaningful line in `package.json` has an equivalent entry in a
fitting JSONC fragment, so that `nanny generate-package` regenerates a
complete, working `package.json` without dropping entries, changing commands
unintentionally, or leaving package metadata out.

## Procedure

1. Inspect the current `package.json`.
2. Inspect the existing `src/packages/**/*.jsonc` fragments.
3. Run `nanny update-package --verbose` to identify:
   * dependencies present in `package.json` but missing from fragments;
   * scripts present in `package.json` but missing from fragments;
   * scripts whose commands differ between `package.json` and fragments;
   * missing, changed, or duplicate `wireit` entries.

   Then run `nanny check`. Its "Generated output" section lists every key that `generate-package` would remove, add, or change. It is the only report for `overrides`, `allowScripts`, and other keys outside dependencies, scripts, and `wireit`; `update-package` does not compare or change them.
4. For every reported difference, update the fitting JSONC fragment. For a nested `overrides` entry, edit the fragment that owns it (`grep -rl overrides src/packages/`) and keep the full nesting.
5. If no suitable fragment exists for a topic, create a new focused fragment
   under `src/packages/<category>/<topic>.jsonc`.
6. Group entries by purpose, not merely by package name:
   * framework/build packages belong with the relevant site/build fragment;
   * linting packages belong with linting fragments;
   * test packages belong with test fragments;
   * design tooling belongs with design fragments;
   * AI/MCP/tooling packages belong with tools fragments;
   * runtime UI packages may need a dedicated site fragment.
7. Preserve `dependencies`, `devDependencies`, `scripts`, `wireit`,
   `overrides`, `allowScripts`, and other package-level sections by placing
   their values in fragments where `nanny generate-package` can merge them
   back.
8. Look for stale fragment entries that the tools cannot find. `nanny` compares fragments only with `package.json`, not with the files in the repository. For each script and `wireit` command in the fragments, confirm that the files it calls still exist (for example under `bin/` or `src/scripts/`), and that the dependencies it needs are still declared. Remove an entry when the thing it calls was removed; do not keep it because `package.json` does not show it now.
9. Run `nanny update-package --verbose` again and resolve every remaining
   reported issue.
10. Run `nanny generate-package`.
11. Run `nanny check`.
12. If `package-lock.json` root metadata is now inconsistent with the
    regenerated `package.json`, refresh it with:

    ```bash
    npm install --package-lock-only --ignore-scripts --no-audit --no-fund
    ```

13. Run `nanny generate-package` again to confirm the generator is
    idempotent.
14. Run `nanny check` again and confirm it reports no issues.
15. Run the repository validation required for package/config changes
    (`npm run ci`, or the checks listed in `AGENTS.md`).

## Constraints

* Do not edit generated `package.json` by hand except as part of running
  `nanny generate-package`.
* Do not remove existing package entries unless the task explicitly requires
  removal.
* Do not leave any root dependency, script, override, allow-script, or
  wireit entry represented only in `package.json`.
* Keep the change scoped to package-fragment source-of-truth repair.
* Preserve existing local changes and do not revert unrelated work.

## Report

Report:

* exactly which fragments were updated or created;
* stale fragment entries that were removed, and why;
* which `nanny` commands were run;
* whether the regenerated `package.json` is clean (`nanny check` passes).
