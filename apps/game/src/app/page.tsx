import manifest from "@break-point/content-sdk/manifest";
import type { ContentManifest } from "@break-point/content-sdk";

const data = manifest as ContentManifest;
const DOCS_URL = (process.env.NEXT_PUBLIC_DOCS_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default function PlayHomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-800 pb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">Break Point Play</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Journeys, Quests &amp; Recall</h1>
          <p className="mt-2 max-w-2xl text-sm text-neutral-400">
            Every journey, interview drill, and boss encounter is generated directly from Break Point&apos;s MDX Codex
            and deep-linked back to the static lesson that teaches it.
          </p>
        </div>
        <a
          href={`${DOCS_URL}/docs`}
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-medium hover:bg-neutral-900"
        >
          Open Static Codex →
        </a>
      </header>

      <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-4">
          <div className="text-2xl font-bold">{data.stats.topics}</div>
          <div className="text-xs text-neutral-400">Topics</div>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-4">
          <div className="text-2xl font-bold">{data.stats.lessons}</div>
          <div className="text-xs text-neutral-400">MDX Lessons</div>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-4">
          <div className="text-2xl font-bold">{data.stats.challenges}</div>
          <div className="text-xs text-neutral-400">Synced Challenges</div>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-4">
          <div className="text-2xl font-bold">{data.stats.gameCartridges}</div>
          <div className="text-xs text-neutral-400">Boss Cartridges</div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Topic Journeys</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.topics.map((topic) => (
            <article
              key={topic.id}
              className="flex flex-col justify-between rounded-xl border border-neutral-800 bg-neutral-900/40 p-5"
            >
              <div>
                <h3 className="font-semibold text-neutral-100">{topic.title}</h3>
                <p className="mt-2 text-xs text-neutral-400">
                  {topic.lessonCount} lessons · {topic.interviewCount} recall drills · {topic.gameCount} boss games
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <a
                  href={`${DOCS_URL}${topic.docsUrl}`}
                  className="text-blue-400 hover:underline"
                >
                  Read MDX →
                </a>
                <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-neutral-300">
                  {topic.id}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
