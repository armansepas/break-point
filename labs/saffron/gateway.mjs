import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const page = readFileSync(new URL("./index.html", import.meta.url));
createServer(async (req, res) => {
  const reply = (status, detail) =>
    res
      .writeHead(status, { "content-type": "application/json" })
      .end(JSON.stringify({ detail }));
  if (req.method === "GET" && req.url === "/")
    return res
      .writeHead(200, { "content-type": "text/html; charset=utf-8" })
      .end(page);
  if (
    !/^(GET \/(menu|report|orders\/\d+)|POST \/orders(\/\d+\/advance)?)$/.test(
      req.method + " " + req.url,
    )
  )
    return reply(404, "Unknown route");
  if (
    req.method === "POST" &&
    req.headers["content-type"] !== "application/json"
  )
    return reply(415, "Expected JSON");
  try {
    let body = "";
    req.setEncoding("utf8");
    for await (const part of req) {
      body += part;
      if (body.length > 4096) return reply(413, "Order too large");
    }
    const result = await fetch("http://kitchen:8000" + req.url, {
      method: req.method,
      signal: AbortSignal.timeout(4500),
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": req.headers["idempotency-key"] || "",
      },
      body: req.method === "POST" ? body : undefined,
    });
    const text = await result.text();
    res
      .writeHead(result.status, {
        "content-type": "application/json",
        "cache-control": "no-store",
      })
      .end(text);
  } catch {
    reply(503, "Kitchen unavailable. Retry with the same order key.");
  }
}).listen(3000, "0.0.0.0");
