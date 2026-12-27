import { createAuth } from "./auth";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

export function isDatabaseConfigured(): boolean {
  const hasRemote = Boolean(
    process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim(),
  );
  if (process.env.VERCEL && !hasRemote) return false;
  return true;
}

export async function readSessionUser(headers: Headers): Promise<SessionUser | null> {
  if (!isDatabaseConfigured()) return null;
  const auth = await createAuth();
  const session = await auth.api.getSession({ headers });
  if (!session?.user) return null;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
  };
}

export async function getOptionalSessionUser(headers: Headers): Promise<SessionUser | null> {
  return readSessionUser(headers).catch(() => null);
}
