import { NextResponse } from "next/server";
import { marked } from "marked";
import { getLessonById, type LessonDetail } from "@break-point/content-sdk";
import { getDocsBaseUrl } from "@/lib/manifest";

async function loadLesson(lessonId: string): Promise<LessonDetail | null> {
  // 1. Local monorepo disk (instant in dev & Node servers)
  try {
    const local = getLessonById(lessonId);
    if (local) return local;
  } catch {
    // Fallback to static Codex CDN below
  }

  // 2. Serverless fallback (Vercel / Netlify / Cloudflare): fetch prebuilt JSON from static Codex CDN
  const docsBase = getDocsBaseUrl();
  const encodedPath = lessonId
    .split("/")
    .map((s) => encodeURIComponent(s))
    .join("/");
  try {
    const res = await fetch(`${docsBase}/content-api/${encodedPath}.json`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Omit<LessonDetail, "topicId" | "type">;
    return {
      ...data,
      topicId: lessonId.split("/")[0] ?? "",
      type: "concept",
    };
  } catch {
    return null;
  }
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string[] }> },
) {
  const { id } = await context.params;
  const lessonId = id.map((seg) => decodeURIComponent(seg)).join("/");
  const lesson = await loadLesson(lessonId);

  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const readableMd = lesson.markdown
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "**$1**")
    .replace(/\[\[([^\]]+)\]\]/g, "**$1**")
    .replace(/^>\s*\[!([a-zA-Z0-9_-]+)\][+-]?\s*(.*)$/gm, "> **$2**");

  const html = await marked.parse(readableMd, { gfm: true, breaks: false });

  return NextResponse.json({
    id: lesson.id,
    title: lesson.title,
    description: lesson.description,
    topic: lesson.topic,
    levels: lesson.levels,
    docsUrl: `${getDocsBaseUrl()}${lesson.docsUrl}`,
    html,
  });
}
