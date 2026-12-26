import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL ?? "file:../../local.db";
const authToken = process.env.DATABASE_AUTH_TOKEN;

export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./drizzle",
  dialect: authToken ? "turso" : "sqlite",
  dbCredentials: authToken ? { url, authToken } : { url },
});
