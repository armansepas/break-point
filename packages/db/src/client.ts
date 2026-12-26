import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema/index.ts";

/**
 * Connects to SQLite via libSQL:
 * - Local dev (zero setup): DATABASE_URL="file:../../local.db" (default)
 * - Production ($0/mo free tier): Turso URL `libsql://<db>.turso.io` + DATABASE_AUTH_TOKEN
 */
export function createDb(
  url = process.env.DATABASE_URL ?? "file:./local.db",
  authToken = process.env.DATABASE_AUTH_TOKEN,
) {
  const client = createClient({
    url,
    ...(authToken ? { authToken } : {}),
  });
  return drizzle(client, { schema });
}

export type BreakPointDb = ReturnType<typeof createDb>;
export * from "./schema/index.ts";
export * from "./gamification.ts";
