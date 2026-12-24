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

App commands will be added here by `add-app-foundation`.
