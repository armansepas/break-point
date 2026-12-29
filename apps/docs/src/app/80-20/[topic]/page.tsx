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

function inline(text: string) {
  return text.split("`").map((part, i) => i % 2 ? <code key={i}>{part}</code> : part);
}

export default async function EssentialsPage(props: Props) {
  const { topic, guide, title, remaining } = await guideFor(props);

  function takeaway(id: string, core: boolean) {
    const lesson = registry.byId.get(id);
    // Keep a single source of truth for the takeaway and its evidence.
    const text = lesson?.body.match(/^## 80\/20\s+(.+?)\[\^focus\]/m)?.[1];
    if (!lesson || lesson.topicId !== topic.id || !text) {
      throw new Error("Missing 80/20 excerpt for " + id);
    }
    const label = noteLabel(lesson, topic);
    const Heading = core ? "h2" : "h3";
    return (
      <section key={id}>
        <Heading id={id.split("/").at(-1)}>{label}</Heading>
        <p>{inline(text)}</p>
        <a href={lesson.docsUrl + "#8020"} aria-label={`Read the full lesson on ${label}`}>
          Read the full lesson →
        </a>
      </section>
    );
  }

  return (
    <article className="essentials">
      <h1>{title}</h1>
      <div className="byline">
        {guide.lessons.length} {guide.lessons.length === 1 ? "core lesson" : "core lessons"} out of {guide.lessons.length + remaining.length} · 1 worked example
      </div>
      <div className="prose">
        <p>{inline(guide.principle)}</p>
        <blockquote>
          <strong>Work through it</strong>
          <p>{inline(guide.example)}</p>
        </blockquote>
        <details>
          <summary><strong>Try it. </strong>{inline(guide.question)}</summary>
          <p>{inline(guide.answer)}</p>
        </details>
        {guide.lessons.map(id => takeaway(id, true))}
        {remaining.length > 0 && (
          <details className="more-lessons">
            <summary>More lesson summaries ({remaining.length})</summary>
            {remaining.map(id => takeaway(id, false))}
          </details>
        )}
        <p><a href={topic.docsUrl}>Full {topic.title} reading order →</a></p>
      </div>
    </article>
  );
}
