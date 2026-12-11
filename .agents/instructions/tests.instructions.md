---
applyTo: "src/tests/**"
---

# Tests

* Write integration tests with the built-in `node:test` runner and `node:assert`. Do not add a third-party test framework.
* Create temporary fixtures and run the compiled CLI with the helpers in `src/tests/helpers.ts`. The tests run against `dist/`, so `npm test` builds first.
* `src/tests/package-init.test.ts` verifies the `package-init` → `generate-package --dry-run` roundtrip.
* `src/tests/readme/` has one file for each `README.md` section and one test for each claim in it. A test marked `todo` is a claim that is known to be false and is tracked in an issue.
