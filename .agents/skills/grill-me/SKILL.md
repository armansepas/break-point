---
name: grill-me
description: Ask sharp clarifying questions before generating anything from a vague or under-specified request, so the result is right in one shot. Use when a task is missing scope, audience, architecture, depth, or format, when a request has two plausible readings, or when the user says grill me.
---

# Grill me

Guessing produces confident garbage. Spend one focused round of questions to get it right the first time.

## When

Grill when **any** of these is unclear and cannot be inferred from `content/index.mdx`, `AGENTS.md`, or the codebase:
- **Scope:** whole topic vs subtopic, docs only vs docs + game + DB, single package vs full monorepo.
- **Depth / level:** default junior→senior mix vs senior-heavy vs nerd internals.
- **Shape:** lesson vs enrich vs interview bank vs game cartridge vs scenario/capstone vs app feature.
- **Two plausible readings:** an instruction that could mean two structurally different things.

Skip grilling when the request is clear, small, or trivially reversible — just state your assumption in one line and execute.

## How

1. **Inspect the repo first.** Never ask something `content/index.mdx`, `package.json`, or existing notes already answer.
2. **Ask everything in one batch:** 2–5 questions, highest leverage first. Never drip-feed one question per turn.
3. **Make answering effortless:**
   - Provide 2–4 concrete options per question, putting your recommended default first (`(Recommended)`).
   - Show the concrete consequence of each option in one line.
   - Use the structured multiple-choice question tool if available; otherwise a numbered list.
4. **After the answers:** restate the locked plan in 1–2 lines, then deliver it completely without re-asking unless a genuinely new blocker appears.
