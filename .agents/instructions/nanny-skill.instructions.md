---
applyTo: "skills/**"
---

# Nanny skill

* `skills/nanny/` is the helper Agent Skill of the npm package. `skills` is in the `files` array of `package.json`, so each change ships with the next release.
* Describe only behaviour that the CLI has. Check `src/commands/` before you document a command, flag, or output.
* Keep the `SKILL.md` front matter valid for the [Agent Skills specification](https://agentskills.io/specification). `src/tests/readme/agent-skill.test.ts` checks the front matter, the routed `references/*.md` files, and the package contents; run `npm run test:readme` after a change.
* `skills/*/scratch/` is gitignored and excluded from the package. Use it only for local notes.
