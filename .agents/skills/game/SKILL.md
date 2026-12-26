---
name: game
description: Author a playable game cartridge (.mdx with type: game and validated JSON encounters/bosses) in content/notes/<Topic>/ for Break Point Play (apps/game). Cartridges sync via packages/content-sdk and packages/db into PostgreSQL with server-side grading, XP, streaks, quests, FSRS reviews, and deep links to static MDX lessons. Use when asked for a game, level, boss battle, or quiz cartridge.
---

# Game

A game note turns a topic (or subtopic) into a **playable battle cartridge** inside **Break Point Play** (`apps/game`): 3–4 progressive encounters culminating in a boss battle. Each challenge links directly to the static MDX lesson (and optional `#heading` anchor) that teaches it.

Unlike local-only quizzes, `apps/game` grades answers **server-side** and persists XP, streaks, quests, achievements, and spaced-repetition (FSRS) progress in **PostgreSQL** via `packages/db`. **The lessons remain the authority** — never invent facts not taught in `content/notes/<Topic>/`; fix the lesson first if a gap exists.

## Where

```text
content/notes/<Topic>/
└─ <Topic> Game - <Name>.mdx
```

Start from `content/templates/Game.mdx`. List the cartridge in `_<Topic>.mdx`'s **Practice** table (`| Game | [[<Topic> Game - <Name>]] | What it drills |`).

## Build a cartridge

1. **Pick scope:** read the topic's lessons and `Interview/` bank first.
2. **Design 3–4 encounters:** each targets a cluster of lessons; the final encounter has `"boss": true`, combining the hardest ideas from earlier encounters.
3. **Write 2–4 challenges per encounter (8–15 total, easy → hard → boss):**
   - `id`: globally unique, immutable forever (e.g. `jsf-01`, `react-hooks-03`). **Never renumber or reuse an `id`** — Postgres keys `user_challenge_attempts` and `user_challenge_srs` on it.
   - `difficulty`: `"easy" | "medium" | "hard" | "boss"`
   - `xp`: `10` (easy), `15` (medium), `25` (hard), `40` (boss)
   - `prompt`: crisp question (plus optional short runnable `"code"` field)
   - `options`: 3–4 distinct choices; `"answer"` is the 0-based index of the single correct option (never leaked to the browser before submission)
   - `explanation`: 1–2 sentences explaining *why* the answer is right
   - `lesson`: exact note title in `content/notes/` (no `[[...]]`, no `.mdx`), plus optional `"anchor"` matching a real heading in that lesson (e.g. `"How it works"`).
   - Good patterns: predict output, spot the bug, pick the right API/trade-off, compare approaches. Vary `"answer"` indices; avoid trivia.
4. **Write clean MDX prose:** `[!abstract]`, `[!tip]`, encounter bullet list linking lessons with `[[...]]`, then the single ```json fence under `## Encounters`.

## Editing an existing game

- Keep `id` (frontmatter), `game_id`, encounter `id`s, and every existing challenge `id` unchanged.
- Adding or rewording challenges is safe. Never silently delete a published challenge ID — if retired, remove it only after checking impact, as `pnpm db:sync-content` marks removed challenges `isActive = false` to preserve user history.

## Validate & wire up

1. Update `_<Topic>.mdx` (Practice table) and `.agents/tools/reading-order.txt`.
2. Run:
   `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`
   Validation checks JSON syntax, Zod schema v1, unique IDs, option uniqueness, answer index bounds, and that every `lesson` (and `anchor`) resolves to an existing `.mdx` note.
3. Append to `content/log.md`: `- [YYYY-MM-DD] game | <Topic> Game - <Name> → N challenges in M encounters (boss included)`.
4. Commit (`feat(<topic>): add <Topic> Game - <Name>`) and push. CI/deploy runs `pnpm db:sync-content` automatically.
