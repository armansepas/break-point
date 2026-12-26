import { createAuth } from "./auth";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export async function getOptionalSessionUser(headers: Headers): Promise<SessionUser | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const auth = createAuth();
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
