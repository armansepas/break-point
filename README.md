# Break Point

> Pause execution. Master how software actually works — an Obsidian-editable MDX engineering knowledge base deployed as **100% static Fumadocs** (`apps/docs`), paired with a **dynamic SQLite-embedded learning & quest platform** (`apps/game`).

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
│   ├── db/                 # Drizzle ORM SQLite/libSQL schema + FSRS scheduler + migrations
│   └── ui/                 # Shared React/MDX components (LevelBadge, PracticeCta)
├── apps/
│   ├── docs/               # Fumadocs (Next.js static export `output: 'export'`) -> Static HTML/CSS/JS
│   └── game/               # Dynamic Next.js App Router + Better Auth + auto-migrating embedded SQLite (`data/break-point.db`)
├── Dockerfile              # One-shot single container serving Play (`/`) + Static Codex (`/codex`) + embedded SQLite (`/data`)
├── fly.toml                # Ready-to-deploy Fly.io persistent volume config
└── .agents/                # Agent-neutral skills & vault tools (symlinked to .claude/skills)
```

## Quick Start (Zero Setup, Embedded SQLite)

```bash
pnpm install
pnpm content:manifest
pnpm dev
```

On first request, `apps/game` **automatically creates `apps/game/data/break-point.db`, runs all Drizzle SQLite migrations (17 tables), and seeds all 32 topics, 701 lessons, 31 journeys, and 1,200 challenges**. No Docker, no external database, no manual migration step required.

## One-Shot Deployment (Single Container, Embedded SQLite)

The root [Dockerfile](./Dockerfile) builds **both** apps into one container:
- **`/`** → Dynamic Break Point Play + embedded SQLite persisted on `/data/break-point.db`
- **`/codex`** → 100% Static Fumadocs Codex (705 pre-rendered HTML pages + static Orama search)

### Option A: Fly.io (persistent volume + auto-deploy on `git push`)
```bash
fly launch --copy-config --no-deploy
fly volumes create breakpoint_data --region fra --size 1
fly secrets set BETTER_AUTH_SECRET="$(openssl rand -base64 32)" BETTER_AUTH_URL="https://<your-app>.fly.dev"
fly deploy
```
Add `FLY_API_TOKEN` (from `fly tokens create deploy`) to GitHub Secrets → `.github/workflows/deploy-fly.yml` auto-deploys on every push to `main`.

### Option B: Railway / Coolify / Dokploy / Any Docker Host
Connect `armansepas/break-point`, select `Dockerfile`, mount a persistent volume at `/data`, and set `BETTER_AUTH_SECRET` + `BETTER_AUTH_URL`. Push to `main` → auto-deploys in one shot.

### Option C: Split Serverless ($0/mo Vercel + Turso)
If you prefer serverless hosting over a persistent volume, set `DATABASE_URL="libsql://..."` + `DATABASE_AUTH_TOKEN="..."` from [Turso](https://turso.tech) and import `apps/docs` (static `out`) and `apps/game` separately on Vercel.

## Editing in Obsidian

Open `content/` (not the repo root) as your Obsidian vault. See [AGENTS.md](./AGENTS.md) and `.agents/skills/` for authoring rules, MDX safety, stable ID guarantees, and git workflow.
