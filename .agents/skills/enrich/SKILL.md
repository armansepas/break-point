---
name: enrich
description: Enrich MDX lessons in content/notes/<Topic>/ and build or extend their linked Interview/ bank by default. Audits what Break Point has against full official docs, fills every missing concept, expands thin sections, updates What Is New, and syncs the manifest for Fumadocs and apps/game. Use when the human says enrich, "I want to know everything about X", "elaborate on X", or "X is incomplete".
---

# Enrich

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

Normal lessons cover the core path. **Enrich covers a chosen topic or subtopic completely**, so at its target levels nothing in official scope is missing or glossed over.

Follow `AGENTS.md` (trust, freshness, MDX safety, stable IDs, git) and load both `lesson` and `interview`. Include interview questions automatically unless the human explicitly opts out. **Latest official docs into `content/raw/`** is mandatory.

## Coverage vs Level

- **Coverage** (this skill): how many concepts are taught and how completely each one is explained.
- **Level** (`junior` · `mid` · `senior` · `nerd`): depth of each piece. Default is the cohesive junior → mid → senior mix unless the human requests otherwise. Never write `nerd` notes automatically; list candidates as plain text in `_<Topic>.mdx`'s **Nerd corner**.

## 0. Pin scope

Scope can be a whole topic (`TypeScript`), a subtopic ("generics in TypeScript"), or a cross-topic theme ("middleware in Node and Hono"). If scope or level mix is unclear, run `grill-me` first.

## 1. Audit existing content

Read `content/notes/<Topic>/_<Topic>.mdx`, every lesson in scope, linked `content/sources/`, practice notes, and `content/notes/<Topic>/Interview/`. Record current `id:` values (never change them!) and note versions.

## 2. Build the full syllabus from primary sources

Fetch into `content/raw/<date>-<slug>-enrich/`:
1. Full official documentation pages in scope.
2. API reference, spec/RFC, and recent release notes / changelogs.
3. Official migration and pitfall guides.

Check every concept in scope for: what problem it solves, every form and option, real-code usage + alternatives, runtime behavior, edge cases/gotchas/version differences, and links to related lessons.

## 3. Show the coverage map

Present a compact table: **concept** | **now (✓ / thin / ✗)** | **missing** | **action** (`extend [[Note]]` / `rewrite` / `new <Title>`), plus planned `<Topic> What Is New` updates and `Interview/` sets.
- Small scope (≤ 3 notes): state plan in 2–3 lines and execute.
- Larger scope: present the map and wait for approval before writing.

## 4. Write lessons, What Is New, and Interview bank

- **Extend before creating.** Keep every existing `id:` intact. Split notes past ~150 lines (`organize`).
- **Running example:** keep one cohesive running example across the topic, progressing junior → mid → senior.
- **MDX & citations:** valid MDX v3, fresh citations in `content/sources/`, `[!conflict]` for disagreements, `## History` for superseded facts, tag `enriched`.
- **Living `<Topic> What Is New.mdx`:** track latest stable release vs previous checkpoint, concrete before/after examples, compatibility limits, `review_after: +1 month`.
- **Interview bank (`content/notes/<Topic>/Interview/`):** follow `interview` skill (~12 questions per new set across easy/medium/hard/expert). Preserve all existing `Q<n>` numbers so Postgres SRS progress never breaks. Every **Learn it** link must resolve to an exact `#Heading` in the enriched `.mdx` lessons.

## 5. Verify & wire up

1. Run code verification in a scratch project and record versions in `[!ai] Verified`.
2. Run `node .agents/tools/mermaid-check/check.mjs "content/notes/<Topic>/"*.mdx`.
3. Update `_<Topic>.mdx` (reading order, Mermaid journey, `## Coverage`, Practice table), `content/index.mdx`, and `.agents/tools/reading-order.txt`.
4. Run `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`.
5. Append to `content/log.md`: `- [YYYY-MM-DD] enrich | <scope> → +N notes, ~M updated, +Q interview questions (<version>)`.
6. Commit in scoped batches (`feat(<topic>): enrich <subtopic>`) and push.
