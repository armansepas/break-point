import Link from "next/link";
import manifest from "@break-point/content-sdk/manifest";
import type { ContentManifest } from "@break-point/content-sdk";

const data = manifest as ContentManifest;
const GAME_URL = (process.env.NEXT_PUBLIC_GAME_URL ?? "http://localhost:3001").replace(/\/$/, "");

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16">
      <section className="mx-auto max-w-3xl text-center">
        <span className="mb-4 inline-block rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-widest opacity-75">
          Break Point Codex
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Pause execution. Master how software actually works.
        </h1>
        <p className="mt-4 text-base opacity-80">
          {data.stats.topics} engineering topics and {data.stats.lessons} living MDX lessons authored in Obsidian,
          deployed 100% statically, and wired directly to {data.stats.challenges} active-recall drills and boss battles
          in Break Point Play.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href={data.topics[0]?.docsUrl ?? "/docs"}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Start Reading Journey →
          </Link>
          <a
            href={GAME_URL}
            className="rounded-lg border px-5 py-2.5 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            Launch Break Point Play
          </a>
        </div>
      </section>

      <section className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.topics.map((topic) => (
          <Link
            key={topic.id}
            href={topic.docsUrl}
            className="group flex flex-col justify-between rounded-xl border border-neutral-200/80 p-4 transition hover:border-blue-500/60 dark:border-neutral-800"
          >
            <div>
              <h2 className="font-semibold group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {topic.title}
              </h2>
              <p className="mt-1 text-xs opacity-70">
                {topic.lessonCount} lessons
                {topic.interviewCount > 0 ? ` · ${topic.interviewCount} Q&As` : ""}
                {topic.gameCount > 0 ? ` · ${topic.gameCount} boss game` : ""}
              </p>
            </div>
            <span className="mt-3 text-xs font-medium text-blue-600 dark:text-blue-400">
              Open topic →
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
