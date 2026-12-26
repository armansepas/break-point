import { NextResponse } from "next/server";
import { marked } from "marked";
import { getLessonById } from "@break-point/content-sdk";
import { getDocsBaseUrl } from "@/lib/manifest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string[] }> },
) {
  const { id } = await context.params;
  const lessonId = id.map((seg) => decodeURIComponent(seg)).join("/");
  const lesson = getLessonById(lessonId);

  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  // Convert Obsidian wikilinks to readable labels and callout markers to clean blockquotes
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
