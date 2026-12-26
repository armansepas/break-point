/**
 * Single-container gateway for one-shot Break Point deployment:
 * - `/codex` and `/codex/*` -> 100% static Fumadocs HTML/CSS/JS/search/content-api from STATIC_CODEX_DIR
 * - Everything else (`/`, `/journeys/*`, `/practice`, `/review`, `/games/*`, `/quests`, `/auth`, `/api/*`)
 *   -> proxied to the local Next.js standalone Break Point Play server (with embedded SQLite at DATA_DIR)
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";

const PORT = Number(process.env.PORT || 8080);
const GAME_PORT = 3001;
const CODEX_DIR = path.resolve(process.env.STATIC_CODEX_DIR || "./codex-out");
const GAME_ENTRY = path.resolve(process.env.GAME_SERVER_ENTRY || "./apps/game/server.js");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

const gameChild = spawn(process.execPath, [GAME_ENTRY], {
  env: {
    ...process.env,
    PORT: String(GAME_PORT),
    HOSTNAME: "127.0.0.1",
    STATIC_CODEX_DIR: CODEX_DIR,
  },
  stdio: "inherit",
});

gameChild.on("exit", (code) => {
  console.error(`Next.js Play server exited with code ${code}`);
  process.exit(code ?? 1);
});

function resolveStaticFile(pathname) {
  let rel = pathname.replace(/^\/codex\/?/, "");
  try {
    rel = decodeURIComponent(rel);
  } catch {
    return null;
  }

  const normalized = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
  const candidates = normalized
    ? [
        path.join(CODEX_DIR, normalized),
        path.join(CODEX_DIR, `${normalized}.html`),
        path.join(CODEX_DIR, normalized, "index.html"),
      ]
    : [path.join(CODEX_DIR, "index.html")];

  for (const file of candidates) {
    if (!file.startsWith(CODEX_DIR)) continue;
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      return file;
    }
  }
  return null;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/codex" || url.pathname.startsWith("/codex/")) {
    const file = resolveStaticFile(url.pathname);
    if (!file) {
      const notFound = path.join(CODEX_DIR, "404.html");
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      if (fs.existsSync(notFound)) {
        fs.createReadStream(notFound).pipe(res);
      } else {
        res.end("Not Found");
      }
      return;
    }

    const ext = path.extname(file).toLowerCase();
    const isHashedAsset = url.pathname.includes("/_next/static/");
    const contentType =
      url.pathname === "/codex/api/search"
        ? "application/json; charset=utf-8"
        : MIME[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": isHashedAsset
        ? "public, max-age=31536000, immutable"
        : "public, max-age=300",
    });
    fs.createReadStream(file).pipe(res);
    return;
  }

  // Proxy everything else to internal Next.js Break Point Play server
  const proxyReq = http.request(
    {
      hostname: "127.0.0.1",
      port: GAME_PORT,
      path: req.url,
      method: req.method,
      headers: req.headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );

  proxyReq.on("error", () => {
    res.writeHead(503, { "Content-Type": "text/plain" });
    res.end("Break Point Play is starting up, refresh in a moment...");
  });

  req.pipe(proxyReq);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Break Point one-shot server listening on http://0.0.0.0:${PORT}`);
  console.log(`  Play:  /`);
  console.log(`  Codex: /codex (static from ${CODEX_DIR})`);
});
