import { NextResponse } from "next/server";
import { and, asc, eq, lte } from "drizzle-orm";
import { userChallengeSrs } from "@break-point/db";
import { getDb } from "@/lib/db";
import {
  filterChallenges,
  getChallengeById,
  manifest,
  toPublicChallenge,
} from "@/lib/manifest";
import { mixedDeck } from "@/lib/deck";
import { readSessionUser, isDatabaseConfigured } from "@/lib/session";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode");
  const lesson = searchParams.get("lesson");
  const topic = searchParams.get("topic");
  const interview = searchParams.get("interview");
  const gameId = searchParams.get("gameId");
  const encounterId = searchParams.get("encounterId");
  const difficulty = searchParams.get("difficulty");
  const limit = Math.min(
    50,
    Math.max(1, Number(searchParams.get("limit") ?? 15) || 15),
  );

  if (mode === "review") {
    const user = await readSessionUser(request.headers).catch(() => undefined);
    if (user === undefined) return new Response(null, { status: 503 });
    const orderedIds: string[] = [];

    if (user && isDatabaseConfigured()) {
      try {
        const db = await getDb();
        const due = await db
          .select({ challengeId: userChallengeSrs.challengeId })
          .from(userChallengeSrs)
          .where(
            and(
              eq(userChallengeSrs.userId, user.id),
              lte(userChallengeSrs.dueAt, new Date()),
            ),
          )
          .orderBy(asc(userChallengeSrs.dueAt))
          .limit(limit);
        for (const row of due) orderedIds.push(row.challengeId);
      } catch {
        return new Response(null, { status: 503 });
      }
    }

    const picked = orderedIds
      .map((id) => getChallengeById(id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    // Top up review deck with fresh cards if fewer than `limit` are currently due
    if (picked.length < limit) {
      const seen = new Set(picked.map((c) => c.id));
      const pool = manifest.challenges.filter(
        (c) => !seen.has(c.id) && (!topic || c.topicId === topic),
      );
      for (const ch of mixedDeck(
        pool,
        Math.floor(Date.now() / 86400000) + 13,
        limit,
      )) {
        if (seen.has(ch.id)) continue;
        if (topic && ch.topicId !== topic) continue;
        picked.push(ch);
        seen.add(ch.id);
        if (picked.length >= limit) break;
      }
    }

    return NextResponse.json({
      mode: "review",
      total: picked.length,
      challenges: picked.map(toPublicChallenge),
    });
  }

  const matched = filterChallenges({
    lesson,
    topic,
    interview,
    gameId,
    encounterId,
    difficulty,
    limit,
  });

  return NextResponse.json({
    mode: "filtered",
    total: matched.length,
    challenges: matched.map(toPublicChallenge),
  });
}
