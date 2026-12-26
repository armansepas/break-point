# Break Point

> Pause execution. Master how software actually works — an Obsidian-editable MDX engineering knowledge base deployed as **100% static Fumadocs** (`apps/docs`), paired with a **dynamic SQLite-backed learning & quest platform** (`apps/game`).

## Quick Start (Local — Zero Setup)

```bash
pnpm install
pnpm content:manifest
pnpm dev
```

- **Codex (Static Docs):** `http://localhost:3000`
- **Play (Dynamic Game):** `http://localhost:3001`
- On first request, `apps/game` automatically creates `apps/game/data/break-point.db`, runs all 17 SQLite migrations, and seeds all 32 topics, 701 lessons, 31 journeys, and 1,200 challenges.

## $0/Month Auto-Deploy on Vercel + Turso (Free SQLite)

Both apps include preconfigured `vercel.json` files and auto-deploy on every `git push` to `main`.

### 1. Create a free SQLite DB on [turso.tech](https://turso.tech) (no credit card, 5 GB free)
```bash
turso db create break-point
turso db show break-point --url        # -> DATABASE_URL
turso db tokens create break-point     # -> DATABASE_AUTH_TOKEN
```
No manual migration/seed step is required — the app **auto-migrates and auto-seeds** Turso on its first request in ~1–2 seconds!

### 2. Import `armansepas/break-point` on [vercel.com](https://vercel.com) (Hobby Free)

- **Project 1 — Static Codex (`break-point-docs`)**
  - **Root Directory:** `apps/docs` *(auto-reads `apps/docs/vercel.json` → static `out/` export)*
  - **Env var:** `NEXT_PUBLIC_GAME_URL` = `https://<your-play-project>.vercel.app`
- **Project 2 — Dynamic Play (`break-point-play`)**
  - **Root Directory:** `apps/game` *(auto-reads `apps/game/vercel.json`)*
  - **Env vars:**
    - `DATABASE_URL` = your Turso `libsql://...` URL
    - `DATABASE_AUTH_TOKEN` = your Turso token
    - `BETTER_AUTH_SECRET` = `openssl rand -base64 32`
    - `BETTER_AUTH_URL` = `https://<your-play-project>.vercel.app`
    - `NEXT_PUBLIC_DOCS_URL` = `https://<your-docs-project>.vercel.app`

## Editing in Obsidian

Open `content/` (not the repo root) as your Obsidian vault. See [AGENTS.md](./AGENTS.md) and `.agents/skills/` for authoring rules, MDX safety, stable ID guarantees, and git workflow.
