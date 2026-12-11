---
applyTo: "src/cli.ts,src/commands/**,src/lib/**"
---

# CLI source

* Do not add a third-party CLI framework. Parse a command's flags in its own `switch` loop, and throw `NannyError` with exit code 1 for an unknown argument or a missing value.
* Use these exit codes through `NannyError`: 0 for success (also for `--help`), 1 for invalid arguments or a runtime error, 2 for missing required files.
* Resolve the fragment directory with `resolvePackagesDir`. Do not add a new source for it without updating the precedence in `README.md` and in `.agents/references/architecture.md`.
* When a change alters behaviour that `README.md` describes, update `README.md` and its test in `src/tests/readme/` in the same change.
* When a change alters behaviour that the nanny skill describes (`skills/nanny/`), update the skill in the same change.
* For the request flow, the module map, configuration precedence, and the fragment commands, read `.agents/references/architecture.md`.
