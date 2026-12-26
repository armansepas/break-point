---
name: lesson
description: Write or rewrite engineering learning notes (.mdx) in content/notes/<Topic>/ as visual, story-driven MDX lessons with Mermaid diagrams, Pattern + real examples, commented code, and stable IDs for Fumadocs and apps/game. Use when ingesting docs or articles to learn from, when asked to explain or teach a topic into Break Point, or when rewriting a lesson.
---

# Lesson

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

A lesson is a self-contained teaching page compiled into the static Fumadocs site (`apps/docs`) and referenced by quests in `apps/game`. It must teach a reader from cold while staying clean and readable inside Obsidian (`content/`).

Follow `AGENTS.md` (trust, freshness, MDX rules, stable IDs, git). **Fetch the latest official docs into `content/raw/` first** (golden rule 6). Never write a lesson from memory. Start each note from `content/templates/Note.mdx`, and each topic entry map from `content/templates/Map.mdx`.

## Frontmatter & Stable ID contract

Every lesson `.mdx` MUST have:
- `id:` immutable slug (`<topic-slug>/<note-slug>`, e.g. `react/components-and-props`). **Never change `id:` once published** — Postgres progress and deep-links depend on it.
- `title:` exact human title (required by Fumadocs).
- `description:` concise 1-sentence summary (used by Fumadocs SEO, cards, and search).
- `type: concept` (or `howto`), `status: draft`, `sources:`, `created:`, `updated:`, `review_after:`, `generated_by:`, `levels:`, `aliases:`, `tags:`.

## Shape: a ballpark, not a form

- **Backbone (always):** frontmatter → `[!abstract]` one-breath summary → core sections → `Related` and footnotes.
- **Optional sections:** include only when they earn their place. Never pad.
- **Scale with complexity:** tiny concept = 20–40 lines; normal = full template core; big = split into atomic lessons ordered in `_<Topic>.mdx`.

## Writing & MDX rules

- **Story before API.** Open with a concrete scenario (who is building what, and what hurts). Reuse the topic's running example across notes.
- **A picture wherever there's a shape.** Use Mermaid (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`). Never ASCII-art diagrams. Folder trees in `text` fences are fine.
- **Diagrams are claims:** every diagram matches cited facts and carries a one-line caption with a footnote.
- **No walls.** Paragraphs ≤ 3 lines, one idea per section, tables for comparisons, Obsidian callouts (`[!tip]`, `[!warning]`, `[!example]-`, `[!question]-`) — compiled automatically by `packages/content-sdk`.
- **Real use, then pattern.** Trace the running example first, then extract the reusable **Pattern** with concise `//` comments on non-obvious lines. Collapse full files in `> [!example]- path`.
- **Define terms on first use**, in one plain-English clause. Name every file path and why it lives there.
- **MDX v3 safety:** escape literal `<` (`\<10ms`, `\<T>`) and bare `{` / `}` outside code fences and inline backticks. Use `{/* comment */}` instead of `%% ... %%` or `<!-- ... -->`. Registered JSX components (e.g. `<PracticeCta />`) are allowed when they add real interactive value.
- **End with "Check yourself":** 2–3 collapsed `[!question]-` callouts.
- **Cite** every factual claim (`[^n]` → `[[src …]]`). Model-added context goes in `> [!ai]` callouts.

## Levels

Follow `AGENTS.md`: blend `junior`, `mid`, and `senior` naturally in one cohesive lesson. Never split or reorder by level. Tag elevated sections/paragraphs inline with `#level/mid` or `#level/senior` (rendered as `<LevelBadge />` in Fumadocs). Never mix `nerd` content into lessons — add candidate subjects as plain text in `_<Topic>.mdx`'s **Nerd corner**.

## Verify

1. **Code:** type-check and run non-trivial snippets against the real package versions; record verified versions in an `[!ai] Verified` callout.
2. **Mermaid:** `node .agents/tools/mermaid-check/check.mjs "content/notes/<Topic>/"*.mdx`.
3. **MDX, links & IDs:** `pnpm content:validate` (must pass with 0 errors).

## Reading journey & Fumadocs wiring

1. Place notes in `content/notes/<Topic>/<Topic Name>.mdx` with entry map `_<Topic>.mdx` (reading order table + clickable Mermaid journey + Practice table).
2. Mirror the reading order in `.agents/tools/reading-order.txt` (one exact filename without `.mdx` per line; each group starts with its `_` map, separated by a blank line).
3. Run `pnpm content:nav` to refresh `[!lesson-nav]` footers, then `pnpm content:manifest` to regenerate Fumadocs `meta.json` and the shared `manifest.json` (which powers `apps/game` Topic Journeys).
4. Add or update the topic's line in `content/index.mdx` and graph color in `content/.obsidian/graph.json` (`organize` → New topic).
5. Run `pnpm content:validate && pnpm content:nav:check`, then commit (`feat(<topic>): add <lesson>`) and push.
