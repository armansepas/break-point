import assert from "node:assert/strict";
import test from "node:test";
import { randomBytes } from "node:crypto";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { authOrigins } from "../src/lib/auth-origins.ts";

const vercel = "https://break-point-play-lac.vercel.app";
const custom = "https://play.break-point.ir";

test("game sign-in accepts both production origins and rejects unrelated sites", async () => {
  const auth = betterAuth({
    ...authOrigins,
    baseURL: vercel,
    database: memoryAdapter({}),
    secret: randomBytes(32).toString("hex"),
    emailAndPassword: { enabled: true },
    logger: { disabled: true },
  });
  for (const origin of [custom, vercel, "https://unrelated.vercel.app"]) {
    // An empty form reaches validation only after the cookie origin check.
    const response = await auth.handler(new Request(
      (origin === vercel ? vercel : custom) + "/api/auth/sign-in/email",
      {
        method: "POST",
        headers: { origin, cookie: "probe=1", "content-type": "application/json" },
        body: "{}",
      },
    ));
    const { code } = await response.json();
    assert.equal(code, origin === custom || origin === vercel ? "VALIDATION_ERROR" : "INVALID_ORIGIN", origin);
  }
});
