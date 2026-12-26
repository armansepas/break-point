---
name: nerd
description: Write a deep-dive MDX nerd note into internals (source code, specs, benchmarks, design history) in content/notes/<Topic>/. Use ONLY when the human explicitly asks for a nerd note on a named subject. Never start one proactively, from a curriculum run, or as a follow-up.
---

# Nerd

A nerd note answers **one deep question** about how something actually works under the hood (e.g., "What changes in V8's hidden classes when a property is deleted?" or "Why is `git status` fast on a 1M-file repo?").

Follow `AGENTS.md` (trust, MDX v3, stable IDs, git) and `lesson` writing rules.

## 0. Strictly on explicit request

- Write a nerd note **only** when the human explicitly asks for a nerd note on a named subject.
- Never propose or fan out nerd notes for a whole topic.

## 1. Pin the exact question

If the request is broad ("Postgres internals"), run `grill-me` to lock: the single question, exact implementation/version, and depth (source walk, reproduction, or benchmark).

## 2. Research primary sources

Fetch into `content/raw/<date>-<slug>-nerd/` in order of authority:
1. Source code at a pinned tag/commit (cite exact file + line range).
2. Specs, RFCs, PEPs, TC39 proposals, or official design docs.
3. Maintainer talks, mailing-list threads, commit messages, and reproducible benchmarks.

Create one source note `content/sources/src <date> <slug> nerd.mdx` holding pinned versions and verbatim quotes/excerpts.

## 3. Prove every key claim

Produce real evidence: a runnable script, benchmark with environment specs, debugger/trace output, or exact source walkthrough. Record versions, hardware/OS, commands, and outputs in `[!ai] Verified`.

## 4. Write & wire up

- **File:** `content/notes/<Topic>/<Topic> Nerd - <Subject>.mdx` from `content/templates/Nerd.mdx` with immutable `id:`, `levels: [nerd]`, `status: draft`, valid MDX v3.
- **Read first:** link the prerequisite lessons so the note skips basics.
- Add the note to `_<Topic>.mdx`'s **Nerd corner** table (and remove it from "Worth a nerd note someday" if listed).
- Update `.agents/tools/reading-order.txt`, run `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`.
- Append to `content/log.md`, commit (`feat(<topic>): add nerd note <subject>`), and push.
