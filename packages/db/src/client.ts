import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index.ts";

export function createDb(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to connect to PostgreSQL.");
  }
  const client = postgres(connectionString, { prepare: false });
  return drizzle(client, { schema });
}

export type BreakPointDb = ReturnType<typeof createDb>;
export * from "./schema/index.ts";
export * from "./gamification.ts";
