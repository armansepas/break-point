import { createAuth } from "./auth";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

export function isDatabaseConfigured(): boolean {
  // Always works locally via default SQLite file (`file:./local.db`) or in production via Turso (`libsql://...`)
  if (process.env.VERCEL && !process.env.DATABASE_URL) return false;
  return true;
}

export async function getOptionalSessionUser(headers: Headers): Promise<SessionUser | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const auth = await createAuth();
    const session = await auth.api.getSession({ headers });
    if (!session?.user) return null;
    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
    };
  } catch {
    return null;
  }
}
