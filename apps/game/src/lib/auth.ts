import { authOrigins } from "./auth-origins";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import * as schema from "@break-point/db/schema";
import { getDb } from "./db";

export async function createAuth() {
  const db = await getDb();
  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    secret:
      process.env.BETTER_AUTH_SECRET ||
      "break-point-local-dev-secret-change-in-production-32chars",
    ...authOrigins,
    emailAndPassword: {
      enabled: true,
    },
    socialProviders:
      process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
        ? {
            github: {
              clientId: process.env.GITHUB_CLIENT_ID,
              clientSecret: process.env.GITHUB_CLIENT_SECRET,
            },
          }
        : undefined,
  });
}
