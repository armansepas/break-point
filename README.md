# Break Point

> Pause execution. Master how software actually works — an Obsidian-editable MDX engineering knowledge base deployed as **100% static Fumadocs** (`apps/docs`), paired with a **dynamic SQLite/Turso-backed learning & quest platform** (`apps/game`).

## Architecture

```text
break-point/
├── content/                # Open THIS folder in Obsidian as your vault
│   ├── notes/<Topic>/      # .mdx lessons, maps, scenarios, capstones, Interview/, Game cartridges
│   ├── sources/            # Cited source notes (survive raw/ deletion)
│   ├── templates/          # .mdx note templates
│   └── raw/                # Git-ignored inbox for fetched docs
├── packages/
│   ├── content-sdk/        # MDX compiler, Remark plugins (wikilinks/callouts/Mermaid/levels), validator & manifest builder
│   ├── db/                 # Drizzle ORM SQLite/libSQL schema (local.db or Turso) + FSRS scheduler + content-sync CLI
│   └── ui/                 # Shared React/MDX components (LevelBadge, PracticeCta)
├── apps/
│   ├── docs/               # Fumadocs (Next.js static export `output: 'export'`) -> Static CDN
│   └── game/               # Dynamic Next.js App Router (Better Auth + Drizzle SQLite + Journeys + Quests + FSRS + Boss Arena)
└── .agents/                # Agent-neutral skills & vault tools (symlinked to .claude/skills)
```

## Quick Start (Zero Docker, Local SQLite)

```bash
pnpm install

# Build manifest + static lesson JSONs and validate all 771 MDX files
pnpm content:manifest
pnpm content:validate

# Create local SQLite database (local.db) and sync all 1,200 challenges
pnpm db:migrate
pnpm db:sync-content

# Run Codex (:3000) and Play (:3001) together
pnpm dev
```

## $0/Month Auto-Deploy on `git push` (Vercel + Turso SQLite)

1. **Create a free SQLite DB on [Turso](https://turso.tech):**
   ```bash
   turso db create break-point
   turso db show break-point --url        # -> DATABASE_URL
   turso db tokens create break-point     # -> DATABASE_AUTH_TOKEN
   ```
   Push schema & sync initial catalog once:
   ```bash
   DATABASE_URL="libsql://..." DATABASE_AUTH_TOKEN="..." pnpm db:migrate
   DATABASE_URL="libsql://..." DATABASE_AUTH_TOKEN="..." pnpm db:sync-content
   ```
2. **Import `armansepas/break-point` into Vercel twice** (both auto-deploy on every push to `main`):
   - **Project 1 — Codex (Static):** Root Directory `apps/docs`, Build Command `cd ../.. && pnpm content:manifest && pnpm --filter @break-point/docs build`, Output Directory `out`, Env `NEXT_PUBLIC_GAME_URL=https://<your-play-domain>`.
   - **Project 2 — Play (Dynamic):** Root Directory `apps/game`, Build Command `cd ../.. && pnpm content:manifest && pnpm --filter @break-point/game build`, Env: `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=https://<your-play-domain>`, `NEXT_PUBLIC_DOCS_URL=https://<your-docs-domain>`.

## Editing in Obsidian

Open `content/` (not the repo root) as your Obsidian vault. See [AGENTS.md](./AGENTS.md) and `.agents/skills/` for authoring rules, MDX safety, stable ID guarantees, and git workflow.
