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
  ["Foundations", Terminal, ["Programming Fundamentals", "Git", "Code Quality", "Networking", "Web Platform"]],
  ["Frontend", Braces, ["JavaScript", "TypeScript", "React", "Next.js", "Zod", "TanStack Form", "Front-end Interview", "Saffron"]],
  ["Backend & data", Database, ["Node Backend", "Auth Concepts", "SQL", "PostgreSQL", "Caching", "Elasticsearch", "Drizzle ORM", "MongoDB", "SQLite", "Kafka", "RabbitMQ", "FastAPI"]],
  ["Languages & tools", Layers, ["Go", "Python", "Web Scraping", "Pydantic", "SQLAlchemy", "Rust"]],
  ["Data science & AI", Orbit, ["pandas", "Data Analysis", "Data Science", "Machine Learning", "AI Fundamentals", "AI SDK", "LangChain", "LangGraph"]],
  ["Architecture & systems", Layers, ["Project Architectures", "System Design"]],
] as const;
const listed = new Set<string>(groups.flatMap(([, , folders]) => [...folders]));
const collections = [...groups, ["More topics", BookMarked, manifest.topics
  .filter(t => !listed.has(t.folder)).map(t => t.folder)] as const];
export default function HomePage() {
  return (
    <main>
      <header className="intro">
        <BookMarked size={34} strokeWidth={1.5} />
        <h1>Engineering library</h1>
        <p>
          {manifest.stats.lessons} notes across {manifest.stats.topics} topics.
          Start with{" "}
          <a href={manifest.journeys[0].nodes[0].docsUrl!}>your first three instructions</a>,{" "}
          try <a href="/saffron">ordering dinner in Saffron</a>, <a href={(process.env.NEXT_PUBLIC_GAME_URL || "http://localhost:3001")+"/world"}>explore Saffron City</a>, or <a href="/interviews">browse interviews by subject</a>.
        </p>
        <p>Hover or focus a dotted link to preview a term. On a phone, tap once for its meaning and again for the full lesson.</p>
      </header>
      <div className="collections">
        <section>
          <h2><BookMarked size={19} /><a href="/interviews">Interviews</a></h2>
          {subjects.map((subject) => (
            <a key={subject.id} href={"/interviews/" + subject.id}>
              {subject.title}<small>{subject.interviewCount} questions</small>
              <ArrowUpRight size={15} />
            </a>
          ))}
        </section>
        {collections.map(([name, Icon, folders]) => folders.length > 0 && (
          <section key={name}>
            <h2>
              <Icon size={19} />
              {name}
            </h2>
            {manifest.topics
              .filter((t) => (folders as readonly string[]).includes(t.folder))
              .map((t) => (
                <a href={t.docsUrl} key={t.id}>
                  {t.title}
                  <small>{t.lessonCount || "Map"}</small>
                  <ArrowUpRight size={15} />
                </a>
              ))}
          </section>
        ))}
      </div>
    </main>
  );
}
