# AGENTS.md

This file is the canonical, agent-independent source of instructions for AI coding agents (Codex, Claude Code, and others) working in this repository.

## Workflow

All work must be connected to a GitHub issue. Before starting any non-trivial change, check for an existing issue or open one. Document progress and decisions as comments on the issue. Reference the issue in commit messages and PRs.

* Commit messages follow Conventional Commits. commitlint checks them in the `commit-msg` hook and in CI.
* `PROJECT.md` and `TODO.md` are local, gitignored working files. Never stage or commit them.

## Commands

```bash
npm run check           # single source of passing validation: Biome + lint + validate + test
npm run build           # compile TypeScript → dist/
npm run typecheck       # type-check without emitting
npm run ci              # typecheck + build (what the publish workflow runs)
npm test                   # build then run all tests with node:test
npm run test:readme        # build then run only the README claim tests
npm run test:package-init  # build then run the package-init roundtrip test
```

There is no watch mode. Run `npm run build` before testing changes locally via the CLI.

## Generated files

* `dist/` is the build output of `npm run build`. Never edit it.
* `CHANGELOG.md` is written by release-it during a release. Never edit it by hand.

## Project

`nanny` is a Node.js ≥ 24 ES-module CLI written in TypeScript. The compiled output lands in `dist/` and the binary entry point is `dist/cli.js`.

## Scoped instructions and references

Before you change files in one of these scopes, read the matching file and follow it. These files have the same authority as this file.

| Scope | Instructions |
| --- | --- |
| `src/cli.ts`, `src/commands/**`, `src/lib/**` | `.agents/instructions/cli-source.instructions.md` |
| `src/tests/**` | `.agents/instructions/tests.instructions.md` |
| `README.md` | `.agents/instructions/readme-claims.instructions.md` |
| `skills/**` | `.agents/instructions/nanny-skill.instructions.md` |

When you change command behaviour, flag parsing, configuration loading, or the package fragment commands, read `.agents/references/architecture.md`.

## Exit codes

* `0` — success
* `1` — invalid arguments or runtime error
* `2` — missing required files
