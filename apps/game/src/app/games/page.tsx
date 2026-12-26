import Link from "next/link";
import { Swords } from "lucide-react";
import { manifest } from "@/lib/manifest";

export default function GamesIndexPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="border-b border-neutral-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
          Boss Battle Arena
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Playable Cartridges</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Turn-based monster encounters authored as <code className="text-neutral-200">type: game</code> MDX notes
          in the Codex. Generate more cartridges anytime with the <code className="text-neutral-200">game</code> skill.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {manifest.games.map((g) => {
          const totalChallenges = g.encounters.reduce((acc, e) => acc + e.challenges.length, 0);
          return (
            <article
              key={g.game_id}
              className="flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 to-neutral-900/60 p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                    {g.topic}
                  </span>
                  <span className="text-xs text-neutral-400">
                    {g.encounters.length} encounters · {totalChallenges} turns
                  </span>
                </div>
                <h2 className="mt-3 text-xl font-bold text-white">{g.title}</h2>
                <ul className="mt-4 space-y-1.5 text-xs text-neutral-300">
                  {g.encounters.map((e) => (
                    <li key={e.id} className="flex items-center gap-2">
                      <span>{e.monster.emoji}</span>
                      <span className={e.boss ? "font-bold text-amber-300" : ""}>
                        {e.boss ? "BOSS · " : ""}
                        {e.title}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={`/games/${encodeURIComponent(g.game_id)}`}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-neutral-950 hover:bg-amber-400"
              >
                <Swords className="h-4 w-4" />
                <span>Play Cartridge →</span>
              </Link>
            </article>
          );
        })}
      </div>
    </main>
  );
}
