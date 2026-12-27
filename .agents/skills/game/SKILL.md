---
name: game
description: Build or enrich playable Break Point adventures, movement, monster fights, challenge stages, coding tests and classic MDX cartridges. Preserve live progress and old routes.
---

# Break Point games

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

Read AGENTS.md, the topic map, lessons and relevant Interview questions. Load lesson and interview. Use enrich for requested deeper coverage. Every puzzle must point to an exact teaching lesson. Keep old lessons, links, maps and question IDs intact.

## Decide where the game lives

- For a new quest, walkable world, coding exercise or richer stage, use the adventure workflow below. The playable entry is `/adventure?quest=<language>`. Link it from the relevant reader and Play surfaces.
- For a classic quiz cartridge, follow the MDX workflow below. Published cartridges, regions, daily reviews and quests are independent of adventure seals and must keep working.

## Build an adventure

Each linked lesson needs a single `## Adventure practice` section. Work through a parallel example with different inputs, explain each change, then hide the answer to a short follow-up. Verify the exported `#adventure-practice` link and run the runner tests.

1. Define the campaign in `apps/game/src/wild/campaigns.ts`. Use permanent language, chapter and puzzle IDs. The mark key is language plus slash plus puzzle ID. Never derive it from order, filenames, display text or mutable hashes. Never insert new requirements into a published stage or before an unlocked chapter. Add a side path or append stages. Preserve the IDs in `published-trials.json` and the guest storage namespace.
2. Give each chapter three monsters. Vary output traces, one-token repairs, ordering, decisions and hands-on coding. Give specific hints that teach a concept. Check that ordering has one defensible sequence and that every answer is unambiguous. For each task use the lesson ID suffix from the generated manifest. Do not invent a link.
3. Introduce the first coding encounter in stage two or three. Space later ones out. Provide a short contract and starter, with at least three deterministic input and expected-output pairs including boundaries. JavaScript and Python implement solve(values). SQL uses fresh in-memory SQLite fixtures, one SELECT or WITH query and ordered row arrays. Put a readable, complete reference solution in src/wild/solutions.ts. The worked answer and scripts/runner.test.mjs use this same code. Check a wrong answer and malformed code too.
4. Keep code inside the disposable QuickJS, WASI Python or in-memory SQLite worker. No host eval, shell execution, network, secrets, real databases or submission logging. Wait for worker readiness, enforce deadlines and terminate on exit. Tests are visible practice feedback. Never issue account XP or trusted rewards for a client-reported pass.
5. Walk the field using keyboard and touch. Test camera bounds, attack reach, retreat, defeat, pause, checkpoint refresh and next-stage unlock. Use original terrain and sprites. Keep the map playable on a narrow phone.
6. Check `apps/game/src/wild/checkpoints.ts` and `/api/adventure`. Merge, deduplicate and scope saves to their owner. Never clear a user store, repurpose a mark, downgrade a journal, or replace a failed load with a blank save. Follow the live-player rules in AGENTS.md.

## Editor and ability checks

For repairs, support the original token and the completed multiline starter. Test a realistic pasted near miss, including a correct second line and an incorrect first line. Name the wrong output and the rule that caused it. Keep Enter for new lines, provide a reset, and ensure field controls never consume editor input. Keep analysis local and execution isolated.

Derive abilities from unique saved seals per quest. Verify replay, retreat, pause and guest reload, including an old completed campaign reaching the first appended stage. Update stage links and boss positions together. Check keyboard and narrow touch controls.

## Release checks for both formats

Run `pnpm content:manifest`, `pnpm --filter @break-point/game test:wild`, `pnpm typecheck`, and `pnpm build`. Use a disposable DATA_DIR without remote DB env variables for integration tests. Check both an existing classic save and a resumed adventure. The compatibility fixture represents published players. Never refresh the checksum to hide an unlock regression. For MDX also run the content checks below.

## Classic MDX cartridges


```text
content/notes/<Topic>/
└─ <Topic> Game - <Name>.mdx
```

Start from `content/templates/Game.mdx`. List the cartridge in `_<Topic>.mdx`'s **Practice** table (`| Game | [[<Topic> Game - <Name>]] | What it drills |`).

## Build a cartridge

1. **Pick scope:** read the topic's lessons and `Interview/` bank first.
2. **Design 3–4 encounters:** each targets a cluster of lessons; the final encounter has `"boss": true`, combining the hardest ideas from earlier encounters.
3. **Write 2–4 challenges per encounter (8–15 total, easy → hard → boss):**
   - `id`: globally unique, immutable forever (e.g. `jsf-01`, `react-hooks-03`). **Never renumber or reuse an `id`** — SQLite/libSQL keys `user_challenge_attempts` and `user_challenge_srs` on it.
   - `difficulty`: `"easy" | "medium" | "hard" | "boss"`
   - `xp`: `10` (easy), `15` (medium), `25` (hard), `40` (boss)
   - `prompt`: starting data, observable goal and response format (plus optional short runnable `"code"` field)
   - `hint`: a concrete clue in plain language. The practice screen reveals this separately before grading.
   - `options`: 3–4 distinct choices; `"answer"` is the 0-based index of the single correct option (never leaked to the browser before submission)
   - `explanation`: work through actual values and rule out a plausible alternative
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
4. Commit (`feat(<topic>): add <Topic> Game - <Name>`) and push. Verify the catalog explicitly. The app’s count-based seed check misses edits when counts stay equal. Never run a production sync as a test.

## Saffron City and second patrols

- Keep the original three required marks for every language stage. Optional patrols have separate permanent IDs. Road drills need their own examples, prompts, clues and explanations. Check for repeated code across routes with the city tests. Road drills must never unlock the original stage or count as a district guard.
- Each city district in `apps/game/src/city/districts.ts` needs a lesson with Adventure practice, a guide experiment, three unique guard puzzles and a matching entry in the road exercise table. Use stable IDs when changing the atlas or route order.
- Keep the city continuous. Generate only nearby blocks and maintain the bounded terrain cache. Verify that street crossings, spawn positions, camera edges, touch movement while striking, journal restore, failed loads and fast travel work. Compare atlas positions with the minimap at narrow widths.
- Distinguish the city’s simulated order from the real services in `labs/saffron`. Test service changes with a disposable Compose project and keep the lab local. Check duplicate requests, insufficient stock, stale transitions and recovery before describing results in the lessons.
- Saffron has three workshops per region. Keep the shared lab file excerpts and their line anchors in sync with the actual lab. Check every right choice against its explanation. Preserve workshop IDs in stamps.ts, the independent guard and road marks, and versioned location migration. Walk through the full receipt route and reload midway. Test both keyboard and touch, with the 28-tile cache limit.
- Adventure fights load one full 1536×1024 or larger 3:2 WebP per chapter from `apps/game/public/wild/arenas/`. Keep the 3×4 biome atlases for small picker previews only. Check terrain clarity at desktop and phone zoom without smoothing the sprites. Preserve the three question guards at indices 0–2 and attach combat-only escorts to a guard. Test dismissal on reload, skill cooldowns, terrain warnings and each boss pattern on both routes. Keep atlas previews aligned with the playable maps.
