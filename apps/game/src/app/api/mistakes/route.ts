import { eq, sql } from "drizzle-orm";
import { userChallengeAttempts as attempts } from "@break-point/db";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getChallengeById, toPublicChallenge } from "@/lib/manifest";
import { readSessionUser } from "@/lib/session";
import type { Entry } from "@/lib/mistakes";

function cards(entries: Entry[]) {
  return entries.flatMap(entry => {
    const challenge = getChallengeById(entry.id);
    return challenge ? [{ ...entry, card: toPublicChallenge(challenge) }] : [];
  });
}

export async function GET(request: Request) {
  const user = await readSessionUser(request.headers);
  const headers = { "Cache-Control": "private, no-store" };
  if (!user) return Response.json({ owner: null }, { headers });

  const db = await getDb();
  const rows = await db.select({
    id: attempts.challengeId,
    misses: sql<number>`sum(case when ${attempts.isCorrect} = 0 then 1 else 0 end)`,
    lastMiss: sql<number>`max(case when ${attempts.isCorrect} = 0 then ${attempts.createdAt} else 0 end)`,
    lastPass: sql<number>`max(case when ${attempts.isCorrect} = 1 then ${attempts.createdAt} else 0 end)`,
  }).from(attempts)
    .where(eq(attempts.userId, user.id))
    .groupBy(attempts.challengeId)
    .having(sql`min(${attempts.isCorrect}) = 0`);
  const summary = new URL(request.url).searchParams.get("summary")==="1";
  return Response.json({ owner: user.id, entries: summary ? rows.filter(row=>getChallengeById(row.id)) : cards(rows) }, { headers });
}

// Guest counts and timestamps stay on the device.
const guestIds = z.array(z.string().max(256)).max(5000);

export async function POST(request: Request) {
  const ids = guestIds.safeParse(await request.json().catch(() => null));
  if (!ids.success) return new Response(null, { status: 400 });
  const challenges = [...new Set(ids.data)].flatMap(id => {
    const challenge = getChallengeById(id);
    return challenge ? [toPublicChallenge(challenge)] : [];
  });
  return Response.json({ challenges });
}
