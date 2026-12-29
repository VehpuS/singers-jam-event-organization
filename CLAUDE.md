# CLAUDE.md

This file provides guidance to Claude Code when working in this repository.

The repo-wide workflow policy is written for any coding agent in [AGENTS.md](AGENTS.md) and imported here:

@AGENTS.md

When working on a change under `openspec/changes/`, [openspec/changes/CLAUDE.md](openspec/changes/CLAUDE.md) adds the execution loop: batches of related subtasks, one commit each, with checkpoints only when asked.

## Commands

```sh
openspec list --json
openspec status --change "<change-name>"
openspec validate --all --strict
```

App, from the repo root with Node 22 (CI runs the same ones):

```sh
npm ci
npm run dev
npm run lint
npm run format:check
npm run typecheck
npm test                 # Vitest; one file: npx vitest run <file>
npx next build
npm run test:e2e         # Playwright, against the production build; needs Postgres and the environment in .github/workflows/ci.yml
```
