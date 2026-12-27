---
name: enrich
description: Deepen Break Point lessons from first principles through advanced decisions. Use for enrichment, shallow explanations, missing prerequisites, linked definitions and hover previews, worked mistakes, new learning tracks or a whole-vault tutoring pass. Includes source checks, Saffron exercises, interview practice and game catalog verification.
---

# Enrich

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

Assume this is the learner’s only textbook. Cover the agreed scope from first principles through independent decisions. A learner should be able to explain the example, predict a changed result, diagnose a plausible mistake and choose where to fix it. More pages, longer prose and extra links alone do not meet this standard.

Follow `AGENTS.md` (trust, freshness, MDX safety, stable IDs, git) and load both `lesson` and `interview`. Include interview questions automatically unless the human explicitly opts out. **Latest official docs into `content/raw/`** is mandatory.

## Coverage vs Level

- **Coverage** (this skill): how many concepts are taught and how completely each one is explained.
- **Level** (`junior` · `mid` · `senior` · `nerd`): depth of each piece. Default is the cohesive junior → mid → senior mix unless the human requests otherwise. Never write `nerd` notes automatically; list candidates as plain text in `_<Topic>.mdx`'s **Nerd corner**.

## 0. Pin scope

Scope can be a whole topic (`TypeScript`), a subtopic ("generics in TypeScript"), or a cross-topic theme ("middleware in Node and Hono"). If scope or level mix is unclear, run `grill-me` first.

## 1. Audit existing content

Read `content/notes/<Topic>/_<Topic>.mdx`, every lesson in scope, linked `content/sources/`, practice notes, and `content/notes/<Topic>/Interview/`. Record current `id:` values (never change them!) and note versions.

For a whole-vault request, inventory every subject from the vault and reading order, including older lessons, scenarios, capstones and independently opened interview sets. Track each page’s starting knowledge, first unexplained term, missing decision or example, destination links and review status. Distinguish pages read and already sufficient, substantively rewritten, linked only and still needing review. Revisit shared prerequisites before dependent lessons. Preserve existing heading anchors, aliases, question numbers, challenge IDs, accepted answers and unlock conditions.

## 2. Build the full syllabus from primary sources

Fetch into `content/raw/<date>-<slug>-enrich/`:
1. Full official documentation pages in scope.
2. API reference, spec/RFC, and recent release notes / changelogs.
3. Official migration and pitfall guides.

Check every concept in scope for: what problem it solves, every form and option, real-code usage + alternatives, runtime behavior, edge cases/gotchas/version differences, and links to related lessons.

## 3. Show the coverage map

Present a compact table: **concept** | **now (✓ / thin / ✗)** | **missing** | **action** (`extend [[Note]]` / `rewrite` / `new <Title>`), plus planned `<Topic> What Is New` updates and `Interview/` sets. Include prerequisite repairs, new subjects and where the learner will practise each decision. For a large scope, group the user-facing plan by subject and retain the page-level audit for verification.
- Small scope (≤ 3 notes): state plan in 2–3 lines and execute.
- Larger scope: present the map and wait for approval before writing.

## 4. Teach one decision at a time

1. Start with a person, a goal, a concrete input and an observable outcome. Use Saffron across subjects. Use an everyday analogy when it makes a first concept easier, then return to real data. Identify units, ownership and which facts are simulated.
2. Show the smallest working example. Read unfamiliar syntax aloud. Trace the actual values in execution order, including intermediate state and what the customer sees. Explain each new term before relying on it.
3. Ask the reader to predict what changes if one input changes. Show a believable wrong approach, the input that exposes it, the wrong output and exactly why it happens. Locate the fix in the right place, such as the form, service, database or report. Explain when the alternative would be appropriate.
4. Apply the fix and rerun both cases. Add an independent variation with a collapsible worked answer. For advanced readers, examine failure recovery, trade-offs, limits and how to test the decision. Avoid repeating a generic introduction or quiz across pages.
5. Connect the decision to its next real use. For example, follow one order through React and Next.js, a server check, a database write, a Kafka event or RabbitMQ task, a report and an assistant response. Pick the relevant steps. Explain how a failure crosses the boundary.

### Link and teach prerequisites

- At the first meaningful use of an unfamiliar word, abbreviation, symbol or operation, give an ordinary-language explanation and a contextual `[[Note#Heading|label]]`. Repeat where a reader can enter independently. Keep code, quotes and headings intact. Resolve ambiguous words by meaning. A conversation thread and a CPU thread need different destinations.
- Put reusable ideas in Programming Fundamentals and language or framework rules with their owning subject. Follow prerequisite links until the explanation rests on familiar ideas. Repair missing, circular or shallow destinations during the same pass. Link back from the foundation to an applied example.
- Write the paragraph immediately after the destination heading as a standalone definition with a tiny example. Keep it short enough for the reader preview. Put diagrams, callouts and code after that paragraph. Give the full page a worked trace, a counterexample and an answered check. Write a useful frontmatter description for page-level links.
- Example path: teach `[[Programming Fundamentals Conversion and Coercion#Coercion|coercion]]` by comparing `"2" + 1` with `2 + 1` in JavaScript. Trace why the first produces text. Validate a quantity before converting it, then ask why a receipt code such as `"007"` should stay text.
- Distinguish `[[Programming Fundamentals Bits and Overflow#Overflow|overflow]]` from `[[Programming Fundamentals Precision and BigInt#Safe integer|precision loss]]`. Trace an unsigned Go byte incrementing past 255 and two adjacent JavaScript IDs comparing equal. Show why `[[Programming Fundamentals Precision and BigInt#BigInt|BigInt]]` needs the original digits to preserve the ID.

### Adapt depth to the subject

- **React and Next.js** — follow an interaction through state, rendering, the server boundary and recovery. Compare a stale or failed request with a successful one.
- **Databases and messaging** — show what one row, document or message means. Trace both a successful write and a crash, conflict or replay. Explain what SQLite, MongoDB, PostgreSQL, RabbitMQ or Kafka guarantees in the example and what the application must enforce.
- **Data analysis, data science and machine learning** — calculate a small case by hand before using a library. Identify units, population, denominator, missing data and decision time. Test a misleading result, compare a baseline and explain uncertainty, leakage or monitoring where relevant.
- **LLMs, TypeScript AI SDK and Python LangChain** — trace input, evidence, tool permissions, output validation and evaluation. Offer a reproducible offline exercise. Distinguish what a mock proves from model quality. Include an unsupported claim or unauthorized request and a safe outcome.

### Publish lessons and practice

- **Extend before creating.** Keep every existing `id:` intact. Split notes past ~150 lines (`organize`).
- **Running example:** keep one cohesive running example across the topic, progressing junior → mid → senior.
- **MDX & citations:** valid MDX v3, fresh citations in `content/sources/`, `[!conflict]` for disagreements, `## History` for superseded facts, tag `enriched`.
- **Living `<Topic> What Is New.mdx`:** track latest stable release vs previous checkpoint, concrete before/after examples, compatibility limits, `review_after: +1 month`.
- **Interview bank (`content/notes/<Topic>/Interview/`):** follow `interview` skill (~12 questions per new set across easy/medium/hard/expert). Preserve all existing `Q<n>` numbers so Postgres SRS progress never breaks. Every **Learn it** link must resolve to an exact `#Heading` in the enriched `.mdx` lessons.

Each practice question must stand alone. Give the starting facts, goal, answer format and constraints. Start the hint with an observation, then teach the next reasoning step. Hide the worked solution, explain a tempting mistake and link to the exact teaching section. Check that prompts and previews do not leak answers. Vary scenarios and inputs across difficulty levels. When preparing future battles, keep recall cards separate from published battle membership.

## 5. Verify & wire up

1. Run code verification in a scratch project and record versions in `[!ai] Verified`.
2. Run `node .agents/tools/mermaid-check/check.mjs "content/notes/<Topic>/"*.mdx`.
3. Update `_<Topic>.mdx` (reading order, Mermaid journey, `## Coverage`, Practice table), `content/index.mdx`, and `.agents/tools/reading-order.txt`.
4. Run `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`.
5. Build the static docs with `pnpm --filter @break-point/docs build`. Check exported anchors and the actual preview text in context. Test mouse hover, keyboard focus, Escape, click, phone tap and opening the full explanation. Check that ordinary links work before hydration. Verify new subjects on the homepage, interview directory and relevant game journeys. Follow the game skill when changing playable content.
6. Read each changed teaching path from the first unfamiliar term through the worked answer. Verify the ordinary case, failure and corrected output. Check each new manifest question for a distinct prompt, hint, explanation and resolving lesson anchor. Separate automated checks from manual teaching review in the handoff. Report coverage gaps and untested examples explicitly.
7. Append to `content/log.md`: `- [YYYY-MM-DD] enrich | <scope> → +N notes, ~M updated, +Q interview questions (<version>)`.
8. Commit in scoped batches (`feat(<topic>): enrich <subtopic>`) and push.
