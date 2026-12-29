---
name: maintain
description: Health check and cleanup for Break Point's MDX vault and content pipeline. Runs MDX validation, finds stale notes past review_after, drafts awaiting review, conflicts, broken wikilinks/anchors, duplicate IDs, Mermaid errors, and old raw/ files safe to delete. Use when asked to maintain, lint, audit, review, clean up, or check stale content.
---

# Maintain

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

Follow `AGENTS.md`. Check today's date first.

## 1. Automated & content scan (report before editing)

Run automated checks first:
- `pnpm content:validate` (MDX v3 syntax, frontmatter `id`/`title`, broken `[[wikilinks]]`, broken `#Heading` anchors in Interview/Game links, duplicate IDs, `type: game` Zod schema)
- `pnpm content:nav:check` (reading-order coverage and `[!lesson-nav]` footers)
- `node .agents/tools/mermaid-check/check.mjs` across changed or suspect topics

Then scan `content/` for:
- **Stale:** `review_after` < today or `status: stale`.
- **Drafts:** `status: draft`, oldest first.
- **Open conflicts:** `[!conflict]` callouts.
- **Unchecked AI:** `[!ai]` blocks inside `verified` notes.
- **Structure drift:** topics missing from `content/index.mdx`, notes missing from `_<Topic>.mdx`, missing teaching sections, untested examples and orphaned practice, missing `meta.json`.
- **Raw cleanup:** `content/raw/` files ingested > 30 days ago whose `content/sources/` note already holds origin + verbatim quotes.

Present a compact checklist with counts, top 5 priorities first.

## 2. Fix

- **Safe without asking:** broken-link typos, missing `meta.json` / manifest regen (`pnpm content:manifest`), navigation footer drift (`pnpm content:nav`), missing frontmatter metadata.
- **Stale notes:** re-fetch latest official docs into `content/raw/`, then re-confirm (bump `updated` + `review_after`), update (move old fact to `## History`, cite new source, `status: draft`), convert to a docs pointer, or archive (`status: archived`, keeping `id:` intact).
- **Ask first:** merging duplicates, resolving `[!conflict]`, marking notes `verified`, deleting files from `content/raw/`.

## 3. Verify, log, and commit

1. Run `pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`.
2. Append one line to `content/log.md`: `- [YYYY-MM-DD] maintain | ...`.
3. Commit each category separately (`fix(<topic>): refresh stale notes`, `chore(content): fix broken links`) and push (`commit` skill).
