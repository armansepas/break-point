---
name: enrich
description: Audit Break Point against complete official documentation and fill missing subjects, examples, linked prerequisites and hands-on practice. Use for enrichment, shallow explanations, missing prerequisites, linked definitions and hover previews, worked mistakes, new learning tracks or a whole-vault tutoring pass. Includes source checks, Saffron exercises, interview practice and game catalog verification.
---

# Enrich

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

Assume this is the learner’s only textbook. Cover the agreed scope from first principles through independent decisions. A learner should be able to explain the example, predict a changed result, diagnose a plausible mistake and choose where to fix it. More pages, longer prose and extra links alone do not meet this standard.

Follow `AGENTS.md` (trust, freshness, MDX safety, stable IDs, git) and load `lesson`, `practice` and `interview`. Include interview questions automatically unless the human explicitly opts out. **Latest official docs into `content/raw/`** is mandatory.

## Coverage vs Level

- **Coverage** (this skill): how many concepts are taught and how completely each one is explained.
- **Level** (`junior` · `mid` · `senior` · `nerd`): depth of each piece. Default is the cohesive junior → mid → senior mix unless the human requests otherwise. Never write `nerd` notes automatically; list candidates as plain text in `_<Topic>.mdx`'s **Nerd corner**.

## 0. Pin scope

Scope can be a whole topic (`TypeScript`), a subtopic ("generics in TypeScript"), or a cross-topic theme ("middleware in Node and Hono"). If scope or level mix is unclear, run `grill-me` first.

A topic name means the full subject by default. A starter, a workshop, the existing sidebar and the features used by Saffron are possible routes through it. None sets its boundary. Keep published navigation working and write full chapters at every entry point. For an explicitly narrow request, record the boundary and report completion only for that slice.

### Whole Library assignments

For a whole-vault pass use the Library collections in `apps/docs/src/app/page.tsx`. Read the current groups and compare with the manifest. Include the dynamically collected More topics and reconcile Interviews with their owning subjects. Keep one owner per category. Process one topic at a time inside that category and one document at a time within that topic. With parallel work explicitly requested, queue categories beyond the repository concurrency limit. A separately assigned project such as Saffron has one dedicated owner and is excluded from overlapping queues.

For each document inspect the actual lesson, follow its prerequisites and source branches, author and run the cases, then record the evidence and remaining gaps by immutable ID. Before moving on, check its inbound and outbound learning path. Preserve a resumable handoff for unfinished branches. The coordinator owns shared navigation, cross-topic changes, integration and release checks. A completed assignment, page count or passing build alone never closes a category.

### Audit what changed before closing a pass

Use the [Library review](library-review.md) to recover unfinished work and the [page ledger](vault-review.md) for immutable IDs. Rebuild the inventory from the current Library, official sources and manifest. The dated report describes a past pass and must never limit the next one.

- Save the starting revision. Compare chapter bodies after stripping frontmatter, generated navigation and whitespace. Review unchanged files and link-only edits individually. Report maps, lists, interview files, teaching chapters and games separately. A new link can help discovery but cannot supply missing instruction where the learner first needs it.
- For each chapter sample the actual decision that changed. State the input, expected observation, alternative, failure and evidence. If changing a number or swapping an application name leaves the reasoning identical, construct a different decision. Include the full setup or an exact link to a runnable setup, and re-run the code as printed.
- Reconcile the previous manifest with the result. Every published lesson, journey and question must still resolve to the same identity. Check prompts, hints, difficulty, rewards and targets separately from answer improvements. A case added beside a question does not imply the other answers were reviewed.
- Verify exported section links from every article. Exercise representative previews, keyboard navigation, touch and script-free links across the groups. Report the difference between file coverage, reference coverage, local evidence and deployment evidence. List specific remaining branches and their next tests, including those that require a provider, browser or topology absent from the lab.

## 1. Derive the syllabus independently

Before using the vault as a checklist, build two inventories from scratch.

1. **Official material.** Find the current stable documentation roots for each owner. Fetch the navigation trees, indexes, guides, concepts, tutorials, API and configuration references, relevant standards, operations, troubleshooting, migrations and release notes into a fresh `content/raw/<date>-<slug>-enrich/` directory. Follow nested navigation, pagination, separate reference sites and linked specifications. Inspect the saved bodies for empty shells, redirects and truncation. Record versions, dates, section URLs and supporting quotes in source notes. Keep inaccessible branches open and name them.
2. **Learner tasks.** Starting with no project, list what a person must understand, build, test, change, diagnose, recover and maintain. Include boundaries between tools, decisions the API index assumes, and cases beyond the running project. For theory, derive the questions a reader should calculate, explain, disprove or use to choose a method. Find primary sources for gaps this second pass reveals.

Expand every branch into teachable decisions. For references account for each public operation, form, option, default, interaction, limit, error and version difference in scope. Group equivalent entries in a worked comparison with an explicit member list. Give different behavior its own explanation and test. Reconcile each parent with its children, including pages reachable only from an index. Repeat discovery when a new dependency or missing branch surfaces. Preserve the source hierarchy so an entire omitted family is visible.

## 2. Audit the vault against both inventories

Read `content/index.mdx`, the curriculum, topic maps including deferred sections, reading order, every in-scope lesson, source note, scenario, capstone and interview set. Inspect related subjects for existing teaching destinations. Record immutable IDs, aliases, anchors, question numbers, accepted answers, challenge membership and unlock conditions before editing. Preserve them throughout.

Maintain a **resumable coverage table** per topic in the topic map’s `## Coverage` section or a linked MDX reference map for large subjects. Use the usual map, source and navigation rules. Keep exact source links via source notes, meaningful labels and real section links. During planning use plain text for missing destinations. Never publish speculative wikilinks.

| Source section or task | Reader can… | Teaching section and prerequisites | Worked case and failure | Independent practice and solution | Status and remaining work |
| --- | --- | --- | --- | --- | --- |
| Specific source heading or task with evidence | Observable decision | Exact anchors | Inputs and outcomes | Exact anchors | State and next action |

- Start every row **unread**. Record **missing**, **thin** (say why) or **blocked** (say what is needed). Mark **covered** only after the teaching review and verification gates pass. For duplicates or material outside the agreed scope record the owner or exclusion reason. Time, difficulty and lack of a Saffron use case leave work open. Keep opt-in nerd subjects separate.
- Read the actual linked section and try its exercise. A title, passing mention, glossary, diagram, source link, release page, interview answer or existing enriched tag cannot establish coverage. Track link-only edits separately from teaching changes.
- For a vault pass, keep a topic-by-topic queue including older material and independent entry points. Work through shared foundations first. At each batch save the remaining rows and next task, then continue through authorized scope. On resume reconcile the table with current sources and files. Reopen affected rows after a source or prerequisite changes.

## 3. Show the gaps and plan the work

Summarize by branch with missing decisions, evidence of shallow teaching, prerequisite repairs, planned lessons, practice and interview sets. Include the version checkpoint and any unresolved source gaps. For up to three notes state the plan briefly and execute. For larger work present the grouped map for approval before writing unless the human has already authorized the scope. Work in dependency order. Resolve genuine scope ambiguity with `grill-me`.

## 4. Build full chapters and teach one decision at a time

Use [the chapter requirements](../TEACHING.md#teach-a-decision-through-several-applications) on **each lesson**. Work through the full body before attaching exercises. For every chapter record the application, changed constraint, competing design, discriminating evidence, tested result and unresolved branch. A practice pass is a separate milestone. Never relabel a practice pass as full source coverage.

For a framework family, enumerate the official children before drafting. For example, open every Hono built-in middleware guide. For each middleware teach when it runs, what it reads and changes, what short-circuits, how order affects another layer, the deployment assumptions, a working integration, a failing input and the observable test. Account for adapter differences, third-party dependencies and when application-specific code is preferable. A link to the API index cannot teach an omitted child.

For a whole vault, reconcile the curriculum’s missing subjects against existing maps, actual application imports, prerequisites and deployment tasks. Allocate independent ownership by subject when delegation is requested. Keep one integrator responsible for shared navigation, source reconciliation, executable checks and published IDs. Review the weakest new chapter in each branch before expanding the pattern. Reject repeated exercises with only renamed inputs, unexplained helpers and examples whose only evidence is a success status.


1. Start with a person, a goal, a concrete input and an observable outcome. Use Saffron across subjects. Use an everyday analogy when it makes a first concept easier, then return to real data. Identify units, ownership and which facts are simulated.
2. Show the smallest working example. Read unfamiliar syntax aloud. Trace the actual values in execution order, including intermediate state and what the customer sees. Explain each new term before relying on it.
3. Ask the reader to predict what changes if one input changes. Show a believable wrong approach, the input that exposes it, the wrong output and exactly why it happens. Locate the fix in the right place, such as the form, service, database or report. Explain when the alternative would be appropriate.
4. Apply the fix and rerun both cases. Add an independent variation with a collapsible worked answer. For advanced readers, examine failure recovery, trade-offs, limits and how to test the decision. Avoid repeating a generic introduction or quiz across pages.
5. Connect the decision to its next real use. For example, follow one order through React and Next.js, a server check, a database write, a Kafka event or RabbitMQ task, a report and an assistant response. Pick the relevant steps. Explain how a failure crosses the boundary.

### Require hands-on work for every substantive decision

- Supply a reproducible starting point. Include setup, complete definitions or an exact link to the working fixture, commands, sample data, expected observations and a reset path. Try it from a clean disposable environment using only what the reader gets. For non-code lessons give the full inputs and work the intermediate steps by hand.
- Work through a successful case and a failure or boundary case. Show the symptom before the diagnosis, isolate the cause, repair it and check both inputs again. Compare a credible alternative and change a constraint so the choice changes. Distinguish a project's assumptions from the documented contract of each tool.
- Give the learner **independent build, diagnosis and design tasks** before revealing solutions. Have them build or modify something, then diagnose a different failure from evidence. Change the setting or constraints enough to require a new decision. Include acceptance checks, progressive hints and collapsed worked solutions with reasoning, intermediate results and a near miss. Renamed variables, recall questions and copying the walkthrough do not qualify.
- For each major branch create or deepen a linked scenario combining its decisions. For whole topics include a capstone that joins branches, introduces a failure midway and tests recovery. Reuse a scenario across rows only when each decision has an identifiable step and check. Provide a path from each lesson to practice and from each solution back to the precise explanation. Keep interview recall additional to this work.

### Link and teach prerequisites

- At the first meaningful use of an unfamiliar word, abbreviation, symbol or operation, give an ordinary-language explanation and a contextual `[[Note#Heading|label]]`. Repeat where a reader can enter independently. Keep code, quotes and headings intact. Resolve ambiguous words by meaning. A conversation thread and a CPU thread need different destinations.
- Put reusable ideas in Programming Fundamentals and language or framework rules with their owning subject. Follow prerequisite links until the explanation rests on familiar ideas. Repair missing, circular or shallow destinations during the same pass. Link back from the foundation to an applied example.
- Write the paragraph immediately after the destination heading as a standalone definition with a tiny example. Follow this preview with the complete worked section. Put diagrams, callouts and code after that paragraph. Give the full page a worked trace, a counterexample and an answered check. Write a useful frontmatter description for page-level links.
- Example path: teach `[[Programming Fundamentals Conversion and Coercion#Coercion|coercion]]` by comparing `"2" + 1` with `2 + 1` in JavaScript. Trace why the first produces text. Validate a quantity before converting it, then ask why a receipt code such as `"007"` should stay text.
- Distinguish `[[Programming Fundamentals Bits and Overflow#Overflow|overflow]]` from `[[Programming Fundamentals Precision and BigInt#Safe integer|precision loss]]`. Trace an unsigned Go byte incrementing past 255 and two adjacent JavaScript IDs comparing equal. Show why `[[Programming Fundamentals Precision and BigInt#BigInt|BigInt]]` needs the original digits to preserve the ID.

### Adapt depth to the subject

- **React and Next.js** — follow an interaction through state, rendering, the server boundary and recovery. Compare a stale or failed request with a successful one.
- **Databases and messaging** — show what one row, document or message means. Trace both a successful write and a crash, conflict or replay. Explain what SQLite, MongoDB, PostgreSQL, RabbitMQ or Kafka guarantees in the example and what the application must enforce.
- **Data analysis, data science and machine learning** — calculate a small case by hand before using a library. Identify units, population, denominator, missing data and decision time. Test a misleading result, compare a baseline and explain uncertainty, leakage or monitoring where relevant.
- **LLMs, TypeScript AI SDK and Python LangChain** — trace input, evidence, tool permissions, output validation and evaluation. Offer a reproducible offline exercise. Distinguish what a mock proves from model quality. Include an unsupported claim or unauthorized request and a safe outcome.

### Publish lessons and practice

- **Choose boundaries by learning task.** Extend a coherent explanation. Create a focused lesson when a decision needs its own setup, examples or practice. Keep the full worked path together regardless of line count. Use `organize` for structural changes and preserve existing routes and anchors.
- **Running example:** keep one cohesive running example across the topic, progressing junior → mid → senior.
- **MDX & citations:** valid MDX v3, fresh citations in `content/sources/`, `[!conflict]` for disagreements, `## History` for superseded facts, tag `enriched`.
- **Living `<Topic> What Is New.mdx`:** track latest stable release vs previous checkpoint, concrete before/after examples, compatibility limits, `review_after: +1 month`.
- **Interview bank (`content/notes/<Topic>/Interview/`):** follow `interview` skill (cover each subtopic across easy/medium/hard/expert, expanding until every major decision is tested). Preserve all existing `Q<n>` numbers so existing SRS progress never breaks. Every **Learn it** link must resolve to an exact `#Heading` in the enriched `.mdx` lessons.

Each practice question must stand alone. Give the starting facts, goal, answer format and constraints. Start the hint with an observation, then teach the next reasoning step. Hide the worked solution, explain a tempting mistake and link to the exact teaching section. Check that prompts and previews do not leak answers. Vary scenarios and inputs across difficulty levels. When preparing future battles, keep recall cards separate from published battle membership.

## 5. Challenge the coverage claim

Apply [the review cases](review.md) before closing a batch. Reopen the official indexes and match every branch and leaf to the table. Then work backwards from each learner task and each assessment to its explanation, prerequisites and source. Walk from the topic map to every teaching page and exercise. Repair orphan pages, broad links, circular prerequisites and missing steps. Repeat until both passes find no new gaps.

Report covered, thin, missing, unread and blocked rows by branch, with exclusions separately justified. Show a real source → section → exercise → solution path and the next unfinished task. A batch can ship as partial. Claim full coverage only for a named scope and version with all in-scope rows taught, practised and verified. Keep open gaps visible in the map. Never infer completion from page counts, passing builds or elapsed effort.

## 6. Verify & wire up

1. Run code verification in a scratch project and record versions in `[!ai] Verified`.
2. Run `node .agents/tools/mermaid-check/check.mjs "content/notes/<Topic>/"*.mdx`.
3. Update `_<Topic>.mdx` (reading order, Mermaid journey, `## Coverage`, Practice table), `content/index.mdx`, and `.agents/tools/reading-order.txt`.
4. Run `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`.
5. Build the static docs with `pnpm --filter @break-point/docs build`. Check exported anchors and the actual preview text in context. Test mouse hover, keyboard focus, Escape, click, phone tap and opening the full explanation. Check that ordinary links work before hydration. Verify new subjects on the homepage, interview directory and relevant game journeys. Follow the game skill when changing playable content.
6. Read each changed teaching path from the first unfamiliar term through the worked answer. Verify the ordinary case, failure and corrected output. Check each new manifest question for a distinct prompt, hint, explanation and resolving lesson anchor. Separate automated checks from manual teaching review in the handoff. Report coverage gaps and untested examples explicitly.
7. Append to `content/log.md`: `- [YYYY-MM-DD] enrich | <scope> → +N notes, ~M updated, +Q interview questions (<version>)`.
8. Commit in scoped batches (`feat(<topic>): enrich <subtopic>`) and push.
