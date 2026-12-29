import { GameLink } from "@/components/GameLink";
import { PinButton, Pinned } from "@/components/Pins";
import { byTitle } from "@/lib/library-items";
import { subjects } from "./interviews/catalog";
import manifest from "@break-point/content-sdk/manifest";
import {
  ArrowUpRight,
  BookMarked,
  Braces,
  Database,
  Layers,
  Orbit,
  Terminal,
} from "lucide-react";

const groups = [
  [
    "Foundations",
    Terminal,
    [
      "Programming Fundamentals",
      "Git",
      "Code Quality",
      "Turborepo",
      "Networking",
      "Web Platform",
    ],
  ],
  [
    "Frontend",
    Braces,
    [
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Zod",
      "TanStack Form",
      "TanStack Query",
      "nuqs",
      "Zustand",
      "Tailwind CSS",
      "shadcn ui",
      "Front-end Interview",
      "Saffron",
    ],
  ],
  [
    "Backend & data",
    Database,
    [
      "Node Backend",
      "Hono",
      "Better Auth",
      "Auth Concepts",
      "SQL",
      "PostgreSQL",
      "Caching",
      "Elasticsearch",
      "Drizzle ORM",
      "MongoDB",
      "SQLite",
      "Kafka",
      "RabbitMQ",
      "FastAPI",
    ],
  ],
  [
    "Languages & tools",
    Layers,
    ["Go", "Python", "Web Scraping", "Pydantic", "SQLAlchemy", "Rust"],
  ],
  [
    "Data science & AI",
    Orbit,
    [
      "pandas",
      "Data Analysis",
      "Data Science",
      "Machine Learning",
      "AI Fundamentals",
      "AI SDK",
      "LangChain",
      "LangGraph",
      "AI Engineering",
    ],
  ],
  [
    "RAG & retrieval",
    BookMarked,
    ["Document Ingestion", "RAG", "Qdrant", "pgvector"],
  ],
  [
    "Architecture & systems",
    Layers,
    ["Project Architectures", "System Design", "Scaling Saffron", "Logging", "OpenTelemetry", "Sentry"],
  ],
] as const;
const listed = new Set<string>(groups.flatMap(([, , folders]) => [...folders]));
const more = manifest.topics
  .filter((t) => !listed.has(t.folder))
  .map((t) => t.folder);
const topicCollections = [
  ...groups,
  ["More topics", BookMarked, more] as const,
].map(([title, Icon, folders]) => ({
  title,
  Icon,
  items: manifest.topics
    .filter((t) => (folders as readonly string[]).includes(t.folder))
    .sort(byTitle)
    .map((t) => ({
      id: "topic:" + t.id,
      title: t.title,
      href: t.docsUrl,
      detail: String(t.lessonCount || "Map"),
    })),
}));
const collections = [
  ...topicCollections,
  {
    title: "Interviews",
    Icon: BookMarked,
    items: subjects.map((subject) => ({
      id: "interviews:" + subject.id,
      title: subject.title,
      href: "/interviews/" + subject.id,
      detail: subject.interviewCount + " questions",
    })),
  },
].sort(byTitle);

export default function HomePage() {
  return (
    <main>
      <header className="intro">
        <BookMarked size={34} strokeWidth={1.5} />
        <h1>Engineering library</h1>
        <p>
          {manifest.stats.lessons} notes across {manifest.stats.topics} topics.
          Start with{" "}
          <a href={manifest.journeys[0].nodes[0].docsUrl!}>
            your first three instructions
          </a>
          , try <a href="/saffron">ordering dinner in Saffron</a>,{" "}
          <GameLink href="/world">explore Driftline</GameLink>
          , or <a href="/interviews">browse interviews by subject</a>.
        </p>
        <p>
          Hover or focus a dotted link to preview a term. On a phone, tap once
          for its meaning and again for the full lesson.
        </p>
      </header>
      <Pinned />
      <div className="collections">
        {collections.map(
          ({ title, Icon, items }) =>
            items.length > 0 && (
              <section key={title}>
                <h2>
                  <Icon size={19} />
                  {title === "Interviews" ? (
                    <a href="/interviews">{title}</a>
                  ) : (
                    title
                  )}
                </h2>
                {items.map((item) => (
                  <div key={item.id} className="pin-row">
                    <a href={item.href}>
                      <span>{item.title}</span>
                      <small>{item.detail}</small>
                      <ArrowUpRight size={15} />
                    </a>
                    <PinButton
                      id={item.id}
                      title={
                        title === "Interviews"
                          ? item.title + " interviews"
                          : item.title
                      }
                    />
                  </div>
                ))}
              </section>
            ),
        )}
      </div>
    </main>
  );
}
