---
name: commit
description: Keep the Break Point monorepo in sync with git and GitHub. Pull (rebase) before starting work, run validation gates, commit in small scoped conventional commits, and push when done. Use after every meaningful content, app, package, or skill change, or when the user says commit.
---

# Commit

Commits are the undo button for bad generation and broken builds. Pull before starting, validate before committing, commit after every logical unit, and push when done.

## Before working: pull

```bash
git status --short
git pull --rebase
```

If a remote is not configured yet, skip pull/push and inform the user. On a rebase conflict, stop and show the conflicting files — never merge note content silently.

## Pre-commit gates

- **Content changes (`content/`):** run `pnpm content:validate` and `pnpm content:nav:check`.
- **Code changes (`apps/`, `packages/`):** run `pnpm typecheck` (and `pnpm build` for app/pipeline changes).

Never commit or push broken MDX, dangling wikilinks, duplicate IDs, or broken TypeScript builds.

## Conventional commit format

```text
<type>(<scope>): <imperative summary, ≤ 60 chars>
```

| type | for |
|---|---|
| `feat` | new lessons, topics, interview banks, game cartridges, or app/package features |
| `fix` | fixing wrong/stale content, broken links, or app/SDK bugs |
| `refactor` | content structure (`organize`) or code refactors |
| `chore` | index, log, manifest, CI, deps, Obsidian config |
| `docs` | `AGENTS.md`, `README.md`, `.agents/skills/` |

**Scopes:** topic kebab-case (`react`, `typescript`, `postgresql`), workspace (`docs`, `game`, `content-sdk`, `db`, `ui`), or meta (`content`, `skills`, `ci`).

Examples:
- `feat(typescript): enrich generics lessons and interview bank`
- `feat(javascript): add async boss game cartridge`
- `feat(docs): add static Orama search and level badges`
- `feat(db): add FSRS spaced-repetition schema and sync CLI`
- `docs(skills): update game skill for Postgres sync`

## Stage, commit, push

```bash
git status --short
git add <specific paths for this logical unit>
git commit -m "<type>(<scope>): <summary>"
git push   # when a remote is configured and the task/milestone is complete
```

Never stage secrets, `.env*` files, or `content/raw/`.
