---
name: ingest
description: Digest raw engineering docs, articles, specs, pastes, and URLs from content/raw/ into cited source notes (content/sources/*.mdx) and MDX lessons (content/notes/<Topic>/*.mdx). Use whenever the user dumps learning material, shares a doc or link to learn from, or says ingest.
---

# Ingest

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

Follow `AGENTS.md`. This repo is public and strictly for engineering knowledge — never ingest private/personal life material here.

## Steps

1. **Find & stage raw material.** Use the given files, or `content/raw/` items not yet recorded in `content/log.md`. If pasted in chat, save verbatim to `content/raw/YYYY-MM-DD-short-title.md` first. If a URL, fetch into `content/raw/` first. If vague, run `grill-me`.
2. **Read completely.** Inspect the full source before planning.
3. **Plan before writing.** Read `content/index.mdx` and grep `content/notes/` for overlap:
   - Prefer updating existing lessons (keeping their immutable `id:`) over creating duplicates.
   - Promote shared concepts to broad topics (`React`, `Web Platform`, `TypeScript`).
   - For large or ambiguous ingests, show a 3–6 bullet plan and ask before writing.
4. **Create the source note:** `content/sources/src YYYY-MM-DD short-title.mdx` (`type: source`, `id: source/...`, `title:`, origin URL, author, exact library version, fetch date, 3-line summary, verbatim key quotes, and linked lessons).
5. **Write or update `.mdx` lessons** via the `lesson` skill: story first, Mermaid diagrams, Pattern + real examples, commented code, MDX v3 safe, citations (`[^1]`), `[!ai]` for model-added context, `[!conflict]` for source disagreements, `## History` for superseded facts, and `review_after` from volatility.
6. **Wire up & validate:**
   - Update `_<Topic>.mdx`, `content/index.mdx`, `content/.obsidian/graph.json` (if new topic), and `.agents/tools/reading-order.txt`.
   - Run `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`.
   - Append to `content/log.md`.
7. **Commit & push:** scoped commit `feat(<topic>): ingest <source>`, then push (`commit` skill).
8. **Report concisely:** created/updated notes, any `[!conflict]` or `[!ai]` items needing review, and optionally offer supporting topics, `interview`, or `game` follow-ups.

## Don'ts

- Never modify or delete files inside `content/raw/` during ingest (cleanup belongs to `maintain` with user approval).
- Never pad thin sources with unverified guesses.
