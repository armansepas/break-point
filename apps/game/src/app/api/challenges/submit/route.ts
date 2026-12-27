import { NextResponse } from "next/server";
import { z } from "zod";
import type { RecallRating } from "@break-point/db";
import { getChallengeById } from "@/lib/manifest";
import { readSessionUser, isDatabaseConfigured } from "@/lib/session";
import { recordAuthenticatedSubmission } from "@/lib/progress-service";

const SubmitSchema = z.object({
  expectedOwner: z.string().nullable().optional(),
  challengeId: z.string().min(1),
  action: z.enum(["reveal", "grade"]).default("grade"),
  selectedOptionIndex: z.number().int().nonnegative().optional(),
  selfRating: z.number().int().min(1).max(4).optional(),
  responseMs: z.number().int().nonnegative().optional(),
});

export async function POST(request: Request) {
  const parsed = SubmitSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const challenge = getChallengeById(parsed.data.challengeId);
  if (!challenge) {
    return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  }

  const user = await readSessionUser(request.headers).catch(() => undefined);
  if (parsed.data.expectedOwner !== undefined &&
      (user === undefined || (user?.id ?? null) !== parsed.data.expectedOwner)) {
    return NextResponse.json({ error: "Notebook session changed" }, { status: 409 });
  }

  // Interview recall supports a 2-step flow: first reveal the model answer, then submit selfRating (1-4)
  if (parsed.data.action === "reveal" && challenge.sourceType === "interview_recall") {
    return NextResponse.json({
      revealed: true,
      answerMarkdown: challenge.answerMarkdown ?? "",
      lessonId: challenge.lessonId,
      lessonTitle: challenge.lessonTitle,
      docsUrl: challenge.docsUrl,
    });
  }

  const isCorrect =
    challenge.sourceType === "game_mcq"
      ? parsed.data.selectedOptionIndex === challenge.answerIndex
      : (parsed.data.selfRating ?? 0) >= 3;

  const rating: RecallRating =
    challenge.sourceType === "game_mcq"
      ? isCorrect
        ? 3
        : 1
      : ((parsed.data.selfRating ?? 1) as RecallRating);

  let persisted = false;
  let xpAwarded = isCorrect ? challenge.xpReward : 0;
  let newlyUnlocked: string[] = [];

  if (user && isDatabaseConfigured()) {
    try {
      const saved = await recordAuthenticatedSubmission({
        userId: user.id,
        userName: user.name,
        challenge,
        isCorrect,
        rating,
        responseMs: parsed.data.responseMs,
      });
      persisted = true;
      xpAwarded = saved.xpAwarded;
      newlyUnlocked = saved.newlyUnlocked;
    } catch (err) {
      console.error("DB submission error (falling back to response):", err);
    }
  }

  return NextResponse.json({
    guest: user === null,
    persisted,
    isCorrect,
    xpAwarded,
    newlyUnlocked,
    correctOptionIndex: challenge.sourceType === "game_mcq" ? challenge.answerIndex : undefined,
    explanation: challenge.explanation ?? null,
    answerMarkdown: challenge.answerMarkdown ?? null,
    lessonId: challenge.lessonId,
    lessonTitle: challenge.lessonTitle,
    docsUrl: challenge.docsUrl,
  });
}
