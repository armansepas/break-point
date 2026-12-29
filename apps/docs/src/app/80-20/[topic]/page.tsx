import { loadContentRegistry } from "@break-point/content-sdk";
import { notFound } from "next/navigation";
import { essentials } from "@/lib/essentials";
import { noteLabel } from "@/lib/library-items";

const registry = loadContentRegistry();
type Props = { params: Promise<{ topic: string }> };

export function generateStaticParams() {
  return essentials.map(({ topicId }) => ({ topic: topicId }));
}

async function guideFor({ params }: Props) {
  const { topic } = await params;
  return essentials.find((item) => item.topicId === topic) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const { title, description } = await guideFor(props);
  return { title, description };
}

export default async function EssentialsPage(props: Props) {
  const { topic, guide, title } = await guideFor(props);
  const lessons = guide.lessons.map((id) => {
    const lesson = registry.byId.get(id);
    // Keep a single source of truth for the takeaway and its evidence.
    const text = lesson?.body.match(/^## 80\/20\s+(.+?)\[\^focus\]/m)?.[1];
    if (!lesson || lesson.topicId !== topic.id || !text) {
      throw new Error("Missing 80/20 excerpt for " + id);
    }
    return { lesson, text };
  });
  return (
    <article className="essentials">
      <h1>{title}</h1>
      <div className="byline">
        {lessons.length} {lessons.length === 1 ? "essential idea" : "essential ideas"} · 1 practice question
      </div>
      <div className="prose">
        <blockquote>{guide.question}</blockquote>
        {lessons.map(({ lesson, text }) => (
          <section key={lesson.id}>
            <h2 id={lesson.id.split("/").at(-1)}>{noteLabel(lesson, topic)}</h2>
            <p>{text.split("`").map((part, i) => i % 2 ? <code key={i}>{part}</code> : part)}</p>
            <a href={lesson.docsUrl + "#8020"}>Read the full lesson →</a>
          </section>
        ))}
        <h2 id="practice">Check yourself</h2>
        <p>{guide.question}</p>
        <details>
          <summary>Show the answer</summary>
          <p>{guide.answer}</p>
        </details>
        <p><a href={topic.docsUrl}>Full {topic.title} reading order →</a></p>
      </div>
    </article>
  );
}
