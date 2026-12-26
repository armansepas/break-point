import Link from "next/link";

const GAME_URL = process.env.NEXT_PUBLIC_GAME_URL ?? "http://localhost:3001";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <span className="mb-4 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-widest opacity-75">
        Break Point Codex
      </span>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Engineering knowledge built to stick
      </h1>
      <p className="mt-4 max-w-xl text-base opacity-80">
        31 engineering topics authored as living MDX notes in Obsidian, deployed 100% statically via Fumadocs,
        and linked directly to Break Point Play quests and spaced repetition.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/docs"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Browse Codex →
        </Link>
        <a
          href={GAME_URL}
          className="rounded-lg border px-5 py-2.5 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-900"
        >
          Open Break Point Play
        </a>
      </div>
    </main>
  );
}
