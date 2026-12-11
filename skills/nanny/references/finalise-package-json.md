# Finalise package.json changes

Run this procedure once after all package changes are complete.

Fragment edits are not visible in `package.json` until regenerated. Never
finish a `package.json` change by editing `package.json` directly — edit the
fragment, then regenerate.

1. Run `nanny update-package --verbose` and resolve anything it reports
   (missing/changed/duplicate scripts or `wireit`, unused dependencies).
2. Run `nanny generate-package` to write the regenerated `package.json`.
3. Run `nanny check` and confirm it reports no issues. Its "Generated output" section must say that `package.json` matches the `generate-package` output. This is the check for content changes that ignores key order. If the installed nanny is older and has no such section, compare by hand before and after step 2:

   ```bash
   cp package.json /tmp/package.before.json   # before step 2
   diff <(jq --sort-keys . /tmp/package.before.json) <(jq --sort-keys . package.json)
   ```

   Only the changes you intended may show.
4. Regenerate the lockfile when dependency state changed, e.g.:

   ```bash
   npm install --package-lock-only --ignore-scripts --no-audit --no-fund
   ```

5. Run the repository's own validation (its single check entrypoint if one
   is documented — e.g. `npm run check` — otherwise the relevant lint/build/
   test scripts).
6. Inspect the final diff for:
   * accidental dependency movement;
   * unexpected version changes;
   * lost scripts;
   * key-order churn caused by fragment merge order (expected — see
     `SKILL.md`'s "Key order is not stable" note — but confirm no values
     actually changed);
   * unrelated lockfile changes.
7. When the change is committed, commit `package.json`, the changed fragments, and the lockfile in the same commit.
8. Return the commands and results to the main workflow.
