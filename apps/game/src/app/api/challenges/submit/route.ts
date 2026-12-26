import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createDb, challenges, userChallengeAttempts, xpLedger } from "@break-point/db";
import { createAuth } from "@/lib/auth";

const SubmitSchema = z.object({
  challengeId: z.string().min(1),
  selectedOptionIndex: z.number().int().nonnegative().optional(),
  selfRating: z.number().int().min(1).max(4).optional(),
  responseMs: z.number().int().nonnegative().optional(),
});

export async function POST(request: Request) {
  const auth = createAuth();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const parsed = SubmitSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const db = createDb();
  const [challenge] = await db
    .select()
    .from(challenges)
    .where(eq(challenges.id, parsed.data.challengeId))
    .limit(1);

  if (!challenge || !challenge.isActive) {
    return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  }

  const answer = challenge.answerJson as {
    answerIndex?: number;
    explanation?: string;
    answerMarkdown?: string;
  };

  const isCorrect =
    challenge.sourceType === "game_mcq"
      ? parsed.data.selectedOptionIndex === answer.answerIndex
      : (parsed.data.selfRating ?? 0) >= 3;

  const xpAwarded = isCorrect ? challenge.xpReward : 0;

  await db.transaction(async (tx) => {
    const attemptId = crypto.randomUUID();
    await tx.insert(userChallengeAttempts).values({
      id: attemptId,
      userId: session.user.id,
      challengeId: challenge.id,
      isCorrect,
      selfRating: parsed.data.selfRating ?? null,
      xpAwarded,
      responseMs: parsed.data.responseMs ?? null,
    });

    if (xpAwarded > 0) {
      await tx.insert(xpLedger).values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        delta: xpAwarded,
        reason: "challenge",
        refId: attemptId,
      });
    }
  });

  return NextResponse.json({
    isCorrect,
    xpAwarded,
    explanation: answer.explanation ?? null,
    answerMarkdown: answer.answerMarkdown ?? null,
    docsUrl: challenge.docsUrl,
  });
}
