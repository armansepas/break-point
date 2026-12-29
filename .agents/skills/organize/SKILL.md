---
name: organize
description: Change Break Point's content structure in content/notes/: create a topic folder, merge, split, move, rename, or promote shared concepts while preserving immutable note IDs and Fumadocs/game links. Use when restructuring, tidying, renaming, or moving notes, or when ingest needs a new topic.
---

# Organize

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

Follow `AGENTS.md`. Commit or stash pending work first so every structural change is cleanly revertible (**one operation per commit**).

## Critical Break Point invariant: NEVER break stable IDs

`apps/game` stores PostgreSQL progress (`user_lesson_progress`, `challenges`, `user_challenge_srs`) keyed on each note's frontmatter `id:`.
- **Rename or move a note:** use `git mv`, **keep the existing frontmatter `id:` untouched**, add the old filename/title to `aliases:`, and re-point every `[[wikilink]]`.
- **Merge A into B:** keep B's `id:`, add A's title to B's `aliases:`, preserve every citation (flagging disagreements with `[!conflict]`), re-point all `[[A]]` links to `[[B]]`, then remove A.
- **Obsolete note:** set `status: archived` and add a `## History` line rather than deleting published IDs.

## When to do what

| Signal | Operation |
|---|---|
| Two notes teach the same concept, or a stub (< 5 lines) belongs inside another | **Merge** (ask first) |
| An independent branch needs a separate learning path and the original chapter stays useful after extraction | **Split** (ask first) |
| Same concept repeated across 2+ library topics | **Promote** to a shared topic (`React`, `Web Platform`, `TypeScript`) (ask first) |
| Better topic fit or improved title | **Move / Rename** (keep `id:`, no need to ask) |
| ≥ 3 notes need a missing topic | **New topic** |
| Two independently navigable subjects need distinct prerequisites and maps | **Split topic** into two sibling folders (never nest subfolders other than `Interview/`) (ask first) |

## Procedures

**New topic:**
1. Create `content/notes/<Topic>/` (broad noun in Title Case).
2. Create `content/notes/<Topic>/_<Topic>.mdx` from `content/templates/Map.mdx` (`id: <topic-slug>/index`, `aliases: [<Topic>]`).
3. Add a line to `content/index.mdx` under Dev.
4. Add a color group to `content/.obsidian/graph.json` → `colorGroups`: `{"query": "path:\"notes/<Topic>\"", "color": {"a": 1, "rgb": <unused-int>}}`.

**Re-point wikilinks across the vault:**
```bash
grep -rlF "[[Old Name" content/notes content/sources content/index.mdx | while read -r f; do
  sed -i 's/\[\[Old Name\([]|#]\)/[[New Name\1/g' "$f"
done
```

## After every operation

1. Update `_<Topic>.mdx` reading order and `.agents/tools/reading-order.txt`.
2. Run `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check` (this regenerates Fumadocs `meta.json` and verifies zero broken links or duplicate IDs).
3. Append to `content/log.md` (e.g. `- [YYYY-MM-DD] organize | rename X → Y`) and commit (`refactor(<topic>): ...`).
