---
name: practice
description: Create MDX practice notes (scenarios and capstones) in content/notes/<Topic>/. A scenario works through a realistic engineering problem or interview prompt as a full chain of thought; a capstone builds a real project chapter by chapter. Use when asked for a scenario, worked problem, exercise, "how would I build/scale X with Y", or a capstone project.
---

# Practice

Read and apply [the teaching guide](../TEACHING.md) before drafting or reviewing any material.

Lessons already teach applied engineering. Scenarios and capstones combine decisions across chapters and test transfer under changed constraints.
Follow `AGENTS.md` (trust, MDX rules, stable IDs, git) and load `lesson` for writing style and verification.

- **Scenario** (`type: scenario`, `content/templates/Scenario.mdx`): one concrete problem or system-design prompt worked through as situation → options (including strong alternatives outside the topic) → observation/consequence/decision reasoning → step-by-step build → bad practices → 30-second answer.
- **Capstone** (`type: capstone`, `content/templates/Capstone.mdx`): one complete app built as a story, where each chapter follows *we want → first idea → why it breaks → what we do instead → commented file*.
- **Location & naming:** `content/notes/<Topic>/<Topic> Scenario - <Problem>.mdx` or `<Topic> Capstone - <Project>.mdx`, with immutable frontmatter `id:`, `title:`, and `description:`.

## Steps

1. **Read the topic first:** inspect `content/notes/<Topic>/_<Topic>.mdx`, its lessons, and `content/index.mdx` for supporting topics. If the build needs an untaught concept, fill the lesson first.
2. **Grill if ambiguous:** use `grill-me` if topic, scenario vs capstone, seniority level, or stack is unclear.
3. **Draft in valid MDX v3:**
   - Name honest strengths of losing options; explain every file path and why it lives there.
   - Show real code followed by the reusable pattern with explanatory `//` comments; collapse full files in `> [!example]- path`.
   - Escape bare `<` and `{` outside code spans/fences; use `{/* ... */}` comments.
   - Set `levels:` and tag elevated pieces inline (`#level/mid`, `#level/senior`); keep `level:` for the prompt's target difficulty.
4. **Verify:**
   - Type-check (`tsc --strict`) and run code against real package versions in a scratch project; record results in `[!ai] Verified`.
   - Validate Mermaid: `node .agents/tools/mermaid-check/check.mjs "<file>"`.
   - Update `_<Topic>.mdx` (Practice table) and `.agents/tools/reading-order.txt` (place after lessons, before `Interview/`).
   - Run `pnpm content:nav && pnpm content:manifest && pnpm content:validate && pnpm content:nav:check`.
5. **Log & commit:** append to `content/log.md`, commit (`feat(<topic>): add scenario/capstone <name>`), and push.
