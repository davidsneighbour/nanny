---
applyTo: "README.md"
---

# README claims

* Each claim in `README.md` has a test in `src/tests/readme/`, with one file for each README section. When you add, change, or remove a claim, update its test in the same change.
* If a claim is known to be false and you do not fix it now, mark its test `todo` and track the claim in a GitHub issue.
* Run `npm run test:readme` after a README change.
