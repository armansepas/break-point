# syntax=docker/dockerfile:1

FROM node:22-slim AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.25.0 --activate

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./
COPY apps/docs/package.json apps/docs/
COPY apps/game/package.json apps/game/
COPY packages/content-sdk/package.json packages/content-sdk/
COPY packages/db/package.json packages/db/
COPY packages/ui/package.json packages/ui/

RUN pnpm install --frozen-lockfile

COPY . .

# Build shared manifest + static CDN lesson JSONs
RUN pnpm content:manifest

# Build static Fumadocs Codex mounted at /codex, linking back to / (Play)
ENV NEXT_PUBLIC_DOCS_BASE_PATH="/codex"
ENV NEXT_PUBLIC_GAME_URL="/"
RUN pnpm --filter @break-point/docs build

# Build dynamic Break Point Play standalone server, linking to /codex (Docs)
ENV NEXT_PUBLIC_DOCS_URL="/codex"
RUN pnpm --filter @break-point/game build

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
ENV DATA_DIR=/data
ENV STATIC_CODEX_DIR=/app/codex-out
ENV GAME_SERVER_ENTRY=/app/apps/game/server.js

# Copy Next.js standalone bundle for Break Point Play
COPY --from=builder /app/apps/game/.next/standalone ./
COPY --from=builder /app/apps/game/.next/static ./apps/game/.next/static
# Copy Drizzle SQLite migrations for automatic on-boot migration inside the app
COPY --from=builder /app/packages/db/drizzle ./drizzle
# Copy 100% static Fumadocs Codex export (HTML + static search + content-api JSONs)
COPY --from=builder /app/apps/docs/out ./codex-out
# Copy single-container gateway
COPY --from=builder /app/scripts/serve-all.mjs ./serve-all.mjs

RUN mkdir -p /data
EXPOSE 8080

CMD ["node", "serve-all.mjs"]
