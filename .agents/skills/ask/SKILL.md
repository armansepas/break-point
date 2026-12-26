---
name: ask
description: Answer the user's engineering question from Break Point's content/notes/ with inline citations and freshness warnings. Use when the user asks what Break Point covers, how something works according to the notes, or asks a technical question the vault likely answers.
---

# Ask

Follow `AGENTS.md`.

1. **Search `content/notes/` and `content/sources/` — never `content/raw/`.** Start with `content/index.mdx`, then relevant `_<Topic>.mdx` maps, then grep filenames, aliases, tags, and bodies.
2. **Check trust & freshness** on every note used: `status`, `updated`, `review_after`, and any `[!conflict]` or `[!ai]` callouts.
3. **Answer concisely:**
   - Direct answer with inline `[[Note Title]]` citations (and file path links when helpful).
   - **Trust line** (only when relevant): flag drafts, stale notes past `review_after`, open conflicts, or claims resting only on `[!ai]` blocks.
   - **Gaps:** state what Break Point does not cover yet; clearly label any supplemental knowledge as "not from Break Point notes".
4. **Stale fast-moving fact?** Offer to re-fetch current official docs and update the note (`maintain` / `lesson`).
5. **Coverage gap?** If the user wants a missing or thin topic covered permanently, offer `lesson` or `enrich` rather than leaving knowledge only in chat.

Never present a `draft` or `stale` note as verified truth.
