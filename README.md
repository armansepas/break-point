# Break Point (`break-point.ir`)

> Pause, inspect, and lock engineering knowledge in — an Obsidian-editable MDX knowledge base deployed statically at `break-point.ir` (`apps/docs`), paired with a dynamic PostgreSQL-backed learning & quest platform at `play.break-point.ir` (`apps/game`).

## Architecture

```text
break-point/
├── content/                # Open THIS folder in Obsidian as your vault
│   ├── notes/<Topic>/      # .mdx lessons, maps, scenarios, capstones, Interview/, Game cartridges
│   ├── sources/            # Cited source notes (survive raw/ deletion)
│   ├── templates/          # .mdx note templates
│   └── raw/                # Git-ignored inbox for fetched docs
├── packages/
│   ├── content-sdk/        # MDX compiler, Remark plugins (wikilinks/callouts/levels), validator & manifest builder
│   ├── db/                 # Drizzle ORM schema (Postgres) + idempotent content-sync CLI
│   └── ui/                 # Shared React/MDX components (LevelBadge, PracticeCta)
├── apps/
│   ├── docs/               # Fumadocs (Next.js static export `output: 'export'`) -> CDN
│   └── game/               # Dynamic Next.js App Router (Better Auth + Drizzle + Journeys + Quests + SRS)
└── .agents/                # Agent-neutral skills & vault tools (symlinked to .claude/skills)
```

## Quick Start

```bash
pnpm install

# Validate all MDX lessons, wikilinks, heading anchors, and game cartridges
pnpm content:validate

# Build the shared manifest (topics, journeys, interview questions, game cartridges)
pnpm content:manifest

# Run static docs locally (http://localhost:3000)
pnpm dev:docs

# Run dynamic game app locally (http://localhost:3001)
# Requires DATABASE_URL and BETTER_AUTH_SECRET in apps/game/.env.local
pnpm db:migrate
pnpm db:sync-content
pnpm dev:game
```

## Editing in Obsidian

Open `content/` (not the repo root) as your Obsidian vault. Install an MDX community plugin in `content/.obsidian/` so `.mdx` files open smoothly in Obsidian alongside standard `[[wikilinks]]`, `> [!callouts]`, Mermaid diagrams, and `#level/*` tags.

## Authoring Rules

See [AGENTS.md](./AGENTS.md) and `.agents/skills/` for agent authoring rules, trust & freshness standards, stable ID guarantees, and git workflow.
