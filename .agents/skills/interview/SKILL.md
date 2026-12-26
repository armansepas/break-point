---
name: interview
description: Build or extend an MDX interview question bank in content/notes/<Topic>/Interview/ (easy to expert), with model answers linking exact lesson headings. Every question automatically syncs into apps/game as an active-recall / spaced-repetition (FSRS) challenge in PostgreSQL. Any knowledge gap gets filled in the lessons first. Use when asked for interview questions, an interview bank, or interview prep.
---

# Interview

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

An interview bank holds real engineering interview questions from **easy → expert**, each with an authoritative answer linking back to the exact lesson section that teaches it.

**Dual purpose in Break Point:**
1. **Static study reference** in Obsidian (`content/`) and Fumadocs (`apps/docs`).
2. **Dynamic active-recall & FSRS spaced-repetition pool** in `apps/game` (`packages/content-sdk` parses every `### Q<n>` heading and `pnpm db:sync-content` upserts it into Postgres as a challenge keyed by `<note-id>::q<n>`).

**The lessons are the knowledge; the bank only asks and answers.** Never ask a question whose answer is missing from the lessons — fill the lesson first (`lesson` skill).

## Where

```text
content/notes/<Topic>/
├─ _<Topic>.mdx                             # links the bank in its Practice table
└─ Interview/
   ├─ _<Topic> Interview.mdx                # bank index: subtopics × difficulty counts
   └─ <Topic> Interview - <Subtopic>.mdx    # one file per subtopic, easy → expert
```

Start from `content/templates/Interview.mdx` and `content/templates/Interview Map.mdx`.

## Stable ID rule (CRITICAL for PostgreSQL)

`packages/content-sdk` derives each challenge's immutable database key from `<frontmatter.id>::q<N>` (e.g. `javascript/interview/array-methods::q4`).
- **Never change** a file's frontmatter `id:`.
- **Never renumber or delete** existing `### Q<n>` headings! Only append higher `Q<n>` numbers when extending a file. If a question becomes obsolete, fix it in place or mark it archived rather than renumbering subsequent questions.

## Difficulty spread & question format

| Tier | Level | What it tests |
|---|---|---|
| `easy` | junior | definitions, core mechanics, straightforward output prediction |
| `medium` | mid | realistic usage, choosing approaches, common bugs |
| `hard` | senior | trade-offs, internals, debugging under load, design constraints |
| `expert` | senior | subtle edge cases, feature interactions, version nuances |

Aim for ~12–25 questions per subtopic (~25% easy, 30% medium, 30% hard, 15% expert).

Use this exact parseable heading + answer callout shape so `packages/content-sdk` extracts prompts, answers, difficulty, and lesson anchors cleanly:

```mdx
### Q7 · hard · Why does `keyof T` on a union give only the shared keys? #level/senior

> [!tip]- Hint
> Trace one concrete input or compare two cases. Keep the answer hidden.

> [!success]- Answer
> **Short answer:** 2–4 lines you'd actually say in an interview.
>
> **Why:** trace an input through the rule and show the observable result. Define new words before using them.
>
> **Common wrong answer:** the classic trap and why it fails.
>
> **Learn it:** [[TypeScript Mapped and Conditional Types#keyof]]
```

- Every question MUST have a `**Learn it:**` (or `**Learn it** ·`) wikilink pointing to an existing lesson + `#Heading` (which becomes the clickable **"Read the lesson"** deep-link inside `apps/game`).
- Escape literal `<` and `{` outside code spans/fences for valid MDX v3.

## Verify & wire up

1. Run non-trivial code snippets against real package versions and record them in an `[!ai] Verified` callout.
2. Update `_<Topic> Interview.mdx` counts and link it from `_<Topic>.mdx`'s **Practice** table and `content/index.mdx`.
3. Update `.agents/tools/reading-order.txt`, then run:
   `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`
4. Confirm zero broken `[[Lesson#Heading]]` anchors and zero duplicate/renumbered `Q<n>` IDs.
5. Append to `content/log.md`, commit (`feat(<topic>): add interview bank <subtopic>`), and push.

## Standalone practice

The reader may draw any one question in isolation. Put shared input data in a single plain paragraph under `> [!tip] Starting example` before the first question. Check that the exported game shows that context. Define each name and include any default data needed to reason through the task. Link every answer to a precise worked section. Verify the subject, set and links in the exported `/interviews` pages during the docs build.
