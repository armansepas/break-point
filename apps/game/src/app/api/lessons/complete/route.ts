import { NextResponse } from "next/server";
import { z } from "zod";
import { getLessonMetaById } from "@/lib/manifest";
import { readSessionUser, isDatabaseConfigured } from "@/lib/session";
import { recordAuthenticatedLessonCompletion } from "@/lib/progress-service";

const CompleteSchema = z.object({
  lessonId: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = CompleteSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const lesson = getLessonMetaById(parsed.data.lessonId);
  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const user = await readSessionUser(request.headers).catch(() => undefined);
  if (user === undefined) return new Response(null, { status: 503 });
  if (user && isDatabaseConfigured()) {
    try {
      const result = await recordAuthenticatedLessonCompletion(
        user.id,
        lesson.id,
      );
      return NextResponse.json({
        persisted: true,
        completed: true,
        xpAwarded: result.xpAwarded,
      });
    } catch (err) {
      console.error("Failed persisting lesson completion:", err);
      return new Response(null, { status: 503 });
    }
  }

  return NextResponse.json({
    persisted: false,
    completed: true,
    xpAwarded: 15,
  });
}
