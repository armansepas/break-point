# Break Point: Agent Rules

Break Point is a public engineering learning monorepo: an **Obsidian-editable MDX vault** (`content/`), deployed as a **100% static Fumadocs site** (`apps/docs`), paired with a **dynamic SQLite/libSQL-backed gamification & spaced-repetition app** (`apps/game`).

The human reads and plays it. The agent authors, verifies, and maintains it.
Raw docs go in (`content/raw/`). Verified, linked, MDX-valid lessons, interview banks, and playable game cartridges come out.

## Golden rules

1. **Pull first.** Run `git pull --rebase` before any new task that changes the repo.
2. **Commit early, commit often, then push.** Commit after **every** meaningful unit (one lesson, one refactor, one package change, one skill update) using conventional commits (`feat(react): add hooks lesson`, `feat(docs): wire mermaid plugin`). **Push when the task is done** (and mid-task on long runs).
3. **Load skills yourself.** Read the skills table below, load every skill the task needs, and chain them automatically.
4. **Vague request? Grill first.** If you can't deliver the exact right output in one shot, run `grill-me` and ask before generating. Never guess.
5. **Never invent, always cite.** See "Trust rules" below.
6. **Latest docs, never memory.** Before writing about any library, framework, tool, or spec, fetch its **current official docs** (and release notes) into `content/raw/`, and write from those. Record exact versions and fetch dates in `content/sources/`.
7. **Never break the MDX or ID contract.** Every note must compile as valid MDX v3, resolve every `[[wikilink]]`, and preserve its immutable frontmatter `id` and challenge/question IDs so user progress in SQLite/libSQL never breaks. Run `pnpm content:validate` before committing content changes.

## One interface for every game

- Keep every game, arcade, battle, practice and review screen inside the Break Point app shell. Register new modes in `apps/game/src/components/Modes.tsx`. Use the shared `Navbar`, `GameFrame` and `GameTools` for the masthead, title, actions and game menu. Never hide the masthead or create a separate game brand, toolbar or navigation scheme.
- Keep the same order and positions on every route. The title sits on the left, game actions sit beside the menu on the right, and the play area starts below. Keep core play controls next to the board or editor. Use the app’s wrap width, serif headings, Inter body, charcoal surfaces, gold actions, thin dividers, icons and focus styles. Reserve unique colors and artwork for gameplay and meaningful feedback.
- Check the game against All games and an existing mode on desktop and a narrow phone. Verify keyboard and touch access, Escape, focus return, pause and resume, and that menus never cover required controls or cause horizontal scrolling.

## Live players — preserve earned progress

This game has live players. Treat published saves and unlocks as a compatibility contract.

- Preserve account IDs, guest storage keys, attempts, XP, streaks, SRS schedules, lessons, achievements, relics and previously unlocked stages. Never reset or reseed player data. Never test against production accounts or execute player code against production services.
- Freeze published challenge membership by ID, including trial requirements. No position-based sampling or new prerequisites for an old reward. Add new IDs for new challenges or incompatible changes. Preserve old routes and saves. Never recycle a retired ID.
- Use additive, idempotent migrations. Test an upgrade on a disposable database with existing saves, including retries and guest reloads. Verify the old records and unlocks still work. Require a verified backup, rollback plan and explicit owner approval before destructive changes.
- Run the game compatibility and runner tests from the game skill before shipping. A failed load is not an empty save. Merge progress monotonically and isolate different users on shared devices.

## Monorepo layout

| Path | What | Who writes |
|---|---|---|
| `content/` | **Open this folder in Obsidian as the vault root.** Contains all `.mdx` knowledge, sources, templates, and `.obsidian/`. | Human + Agent |
| `content/raw/` | Git-ignored inbox: fetched docs, specs, pastes. Immutable; deletable after ingest. | Human / Fetch |
| `content/sources/` | One `.mdx` note per ingested source: origin, version, fetch date, verbatim key quotes. **Survives `raw/` deletion.** | Agent |
| `content/notes/<Topic>/` | Atomic `.mdx` lessons, maps, scenarios, capstones, nerd notes, game cartridges, plus generated `meta.json` for Fumadocs. | Agent |
| `content/notes/<Topic>/Interview/` | Topic interview bank: one `.mdx` file per subtopic, easy → expert, auto-synced as recall/SRS quests in `apps/game`. | Agent |
| `content/notes/<Topic>/_<Topic>.mdx` | Topic entry map (reading order, Mermaid journey, Practice table). Drives both Fumadocs sidebar and `apps/game` Topic Journeys. | Agent |
| `content/index.mdx` | Master catalog of all engineering topics. Read this first. | Agent |
| `content/Curriculum.mdx` | Engineering curriculum roadmap (done vs planned topics). | Agent |
| `content/log.md` | Append-only history of ingests, enrichments, interview banks, games, and maintenance. | Agent |
| `content/templates/` | `.mdx` templates for all learning note types. | Agent |
| `packages/content-sdk/` | Shared parser, slugger, Remark plugins (`[[wikilinks]]`, Obsidian callouts, `#level/*` tags), MDX validator, and manifest generator. | Agent |
| `packages/db/` | Drizzle ORM SQLite/libSQL schema (auth, catalog, user progress, FSRS spaced repetition, quests, XP ledger) + `sync-content` CLI. | Agent |
| `packages/ui/` | Shared React/MDX components (`LevelBadge`, `PracticeCta`, callouts). | Agent |
| `apps/docs/` | **Fumadocs** (`output: 'export'`). Fully static CDN deployment with static Orama search. | Agent |
| `apps/game/` | **Dynamic Next.js App Router** app with Better Auth, Drizzle + SQLite/libSQL, Journeys, Quests, FSRS reviews, and lesson drawer linking to `apps/docs`. | Agent |
| `.agents/skills/` | Agent-neutral skills (`.claude/skills` is a symlink here). | Agent |

Never put agent-authored notes in `content/raw/`. Never edit files inside `content/raw/`. Never store personal life data, secrets, or private notes in this public repository.

## MDX & Note format

File names are human titles in Title Case (`React Components and Props.mdx`), unique across `content/notes/`.
Source notes are `src YYYY-MM-DD short-title.mdx`.

```yaml
---
id: react/components-and-props            # IMMUTABLE slug; SQLite/libSQL & URLs depend on it
title: "React Components and Props"       # Required by Fumadocs
description: "One-sentence summary."      # Used for SEO & cards
type: concept | howto | scenario | capstone | interview | game | source | map | list
status: draft | verified | stale | archived
sources: ["[[src 2026-11-29 react docs]]"]
created: 2026-12-26
updated: 2026-12-26
verified:                                 # date human confirmed it; empty until then
review_after: 2027-06-26
generated_by: "<model id> · <effort> · <harness>"
levels: [junior, mid]
aliases: []
tags: []
---
```

### MDX v3 + Obsidian authoring rules

- **Keep Obsidian syntax readable:** Write `[[Note Name]]`, `[[Note#Heading|Label]]`, `> [!abstract]` / `> [!tip]` / `> [!warning]` / `> [!ai]` / `> [!success]- Answer` callouts, ```` ```mermaid ```` diagrams, and `#level/mid` / `#level/senior` tags normally. `packages/content-sdk` Remark plugins compile all of them for Fumadocs.
- **Keep MDX v3 strictly valid:**
  - Outside code fences and inline backticks, escape literal `<` (`\<10ms`, `\<T>`) and bare `{` / `}` (`\{value\}`) unless writing an intentional JSX component.
  - Use `{/* comment */}` instead of `<!-- comment -->` or Obsidian `%% comment %%`.
  - JSX components (`<PracticeCta />`, `<LevelBadge />`, interactive demos) are welcome when they genuinely improve learning, and must be registered in `apps/docs` MDX components.
- **Stable IDs are forever:**
  - Never change a note's `id:` once published. If you move or rename a file, keep its `id:` and add the old title to `aliases`.
  - Never renumber or reuse `challenge.id` in `type: game` notes or `### Qn` numbers in `Interview/` files. `apps/game` keys user attempts, XP, and spaced-repetition state on those IDs.

### Provenance: `generated_by`

Every `.mdx` file an agent writes or rewrites carries `generated_by: "<exact model id> · <effort> · <harness>"`.
- Use exact values or `unknown` if unsure. Never guess.
- **Rewrites** replace the line. **Small edits** (links, typos, footers) leave it alone.
- Human-written notes omit `generated_by`.

### Levels: `junior` · `mid` · `senior` · `nerd`

- **Quality and flow come first:** never split or reorder a lesson just to group by level.
- **Default mix:** blend junior, mid, and senior as the concept needs. List every level in `levels:` (lowest first).
- **Mark inline:** untagged text is at the lowest level. Tag higher sections/paragraphs with `#level/mid` or `#level/senior` (compiled to `<LevelBadge />` in Fumadocs).
- **`nerd` is separate and opt-in only:** `<Topic> Nerd - <Subject>.mdx` (`levels: [nerd]`). Never write nerd notes on your own initiative; only when the human explicitly asks for a named subject.

## Trust rules: accuracy & freshness

1. **Cite or label.** Non-obvious claims trace to a source note (`[^1]` → `[[src …]]`). Model-added context goes in `> [!ai] Added context, not from a source`.
2. **Never invent.** No made-up versions, benchmarks, dates, or APIs. Write `TBD` or ask.
3. **Quote what matters.** Source notes in `content/sources/` preserve URL, version, date fetched, and verbatim quotes behind key claims.
4. **Draft by default.** Agent-authored notes start `status: draft`. Only the human sets `verified`.
5. **Show conflicts.** If a newer source disagrees, keep both and add `> [!conflict] [[src A]] says X; [[src B]] (newer) says Y.`
6. **Supersede, don't erase.** Move outdated facts into `## History` with dates.
7. **Freshness (`review_after`):** fast-moving APIs/versions = `+1 month`, frameworks/tools = `+6 months`, core CS/language concepts = `+2 years`, timeless/history = empty.

## Verification gates

Before committing any change:
- **Content changes:** run `pnpm content:validate` (MDX compilation, wikilinks, heading anchors, stable IDs, game JSON schema) and `pnpm content:nav:check` (reading journey footers). If reading order changed, run `pnpm content:nav` and `pnpm content:manifest`.
- **Code changes (`apps/*`, `packages/*`):** run `pnpm typecheck` and `pnpm build` for affected workspaces.

## Log format

Append one line at the bottom of `content/log.md`:
`- [YYYY-MM-DD] <action> | <summary>`

## Subagents

Use subagents sparingly (at most 3 running at once). No automatic fan-out. Every subagent sets its own `generated_by`.

## Skills

Load skills automatically from `.agents/skills/<name>/SKILL.md` whenever a task matches:

| Skill | Use when |
|---|---|
| `commit` | start of task (pull), after each logical unit (commit), end of task (push) |
| `grill-me` | vague or ambiguous request; ask sharp clarifying questions before building |
| `ingest` | docs, URLs, or files in `content/raw/` to turn into source notes and lessons |
| `lesson` | writing or rewriting `.mdx` lessons for a framework, language, or concept |
| `enrich` | covering a topic or subtopic completely (every concept + linked interview bank) |
| `interview` | building or extending an `Interview/` question bank (easy → expert), which also powers `apps/game` recall/SRS quests |
| `game` | walkable adventures, monster combat, coding tests, puzzles, live save compatibility and classic MDX cartridges |
| `practice` | creating worked scenarios (`type: scenario`) or capstone projects (`type: capstone`) |
| `nerd` | deep-dive internals note — ONLY when the human explicitly asks for a named subject |
| `organize` | structural changes: new topic, merge, split, move, rename, promote (preserving stable IDs) |
| `maintain` | vault health check: stale notes, drafts, conflicts, broken links, MDX validation, raw cleanup |
| `ask` | answering a question from `content/notes/` with citations and freshness warnings |

## Teach every prerequisite where the reader meets it

- Assume this is the reader’s only textbook. At the first meaningful use of an unfamiliar term, symbol or abbreviation, show a concrete input and result, explain it in ordinary language, and add a native Obsidian link to the exact teaching section. Repeat the link in independently opened exercises and interview explanations. Never rely on a glossary at the end to explain an earlier step.
- Put reusable ideas in Programming Fundamentals. Link language-specific behavior to the relevant language lesson. For example, explain conversion before JavaScript coercion, and explain range and overflow before choosing BigInt. If a destination is missing or shallow, write or deepen it in the same change. Follow prerequisites down to everyday words and avoid circular explanations.
- Write the first paragraph after each linked heading as a short, standalone preview with a tiny example. Follow it with a worked trace, a changed input that exposes a mistake, and an answered self-check. Use meaningful labels in the sentence. Keep code fences, identifiers, headings, question IDs and accepted answers intact. Avoid linking ambiguous words by spelling alone.
- Verify links in the vault and exported docs, including section anchors. Check hover, keyboard focus, Escape, click and phone access to the preview and full explanation. Keep ordinary links usable before JavaScript loads. Review actual teaching separately from counts of links or mechanically updated pages.
