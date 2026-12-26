"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookOpen, Compass, Flame, RotateCcw, Search, Swords, Trophy, Zap } from "lucide-react";
import type { ContentManifest } from "@break-point/content-sdk";
import type { UserDashboardState } from "@/lib/progress-service";

const DOCS_URL = (process.env.NEXT_PUBLIC_DOCS_URL ?? "http://localhost:3000").replace(/\/$/, "");

export function DashboardClient({ data }: { data: ContentManifest }) {
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "with-drills" | "with-games">("all");
  const [me, setMe] = useState<UserDashboardState | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setMe(d as UserDashboardState);
      })
      .catch(() => {});
  }, []);

  const filteredTopics = useMemo(() => {
    return data.topics.filter((t) => {
      if (filterMode === "with-drills" && t.interviewCount === 0) return false;
      if (filterMode === "with-games" && t.gameCount === 0) return false;
      if (query.trim() && !t.title.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [data.topics, filterMode, query]);

  const completedSet = useMemo(() => new Set(me?.completedLessonIds ?? []), [me]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Player Hero Banner */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-neutral-800 bg-gradient-to-br from-neutral-900 via-neutral-900/80 to-blue-950/30 p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                {me?.mode === "authenticated"
                  ? `Welcome back, ${me.user?.name}`
                  : "Guest Mode · Progress saves once signed in"}
              </p>
              <h1 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
                Turn MDX lessons into durable memory traces
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/review"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
              >
                <RotateCcw className="h-4 w-4" />
                <span>
                  Daily Review{me?.dueReviewsCount ? ` (${me.dueReviewsCount} due)` : ""}
                </span>
              </Link>
              <Link
                href="/games"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <Swords className="h-4 w-4" />
                <span>Boss Arena</span>
              </Link>
            </div>
          </div>

          {/* XP Level Bar */}
          <div className="mt-6 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-white">
                <Zap className="h-4 w-4 text-blue-400" />
                Level {me?.profile.level ?? 1} · {me?.profile.xpTotal ?? 0} XP
              </span>
              <span className="text-neutral-400">
                {me?.profile.currentLevelXp ?? 0} / {me?.profile.nextLevelXp ?? 100} XP to next level
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-800">
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{ width: `${me?.profile.progressPercent ?? 0}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-neutral-400">
              <span className="flex items-center gap-1 text-amber-300">
                <Flame className="h-3.5 w-3.5" /> {me?.profile.currentStreak ?? 0}-day streak
              </span>
              <span>{data.stats.topics} topics</span>
              <span>{data.stats.lessons} MDX lessons</span>
              <span>{data.stats.challenges} challenges</span>
            </div>
          </div>
        </div>

        {/* Daily Quests Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <Trophy className="h-4 w-4 text-amber-400" />
                Daily Quests
              </h2>
              <Link href="/quests" className="text-xs text-blue-400 hover:underline">
                View all →
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {(me?.quests ?? []).slice(0, 3).map((q) => {
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                return (
                  <div key={q.id} className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-200">{q.title}</span>
                      <span className="font-semibold text-amber-300">+{q.rewardXp} XP</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-800">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-neutral-400">
                        {q.progress}/{q.target}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {me?.mode !== "authenticated" ? (
            <Link
              href="/auth"
              className="mt-4 block rounded-lg border border-blue-500/40 bg-blue-500/10 py-2 text-center text-xs font-semibold text-blue-300 hover:bg-blue-500/20"
            >
              Sign in to persist XP, streaks &amp; FSRS →
            </Link>
          ) : null}
        </div>
      </section>

      {/* Topic Journeys Explorer */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Compass className="h-5 w-5 text-blue-400" />
            <span>Topic Journeys ({filteredTopics.length})</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-neutral-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter topics…"
                className="rounded-lg border border-neutral-800 bg-neutral-900 py-1.5 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {(
              [
                ["all", "All"],
                ["with-drills", "Has Drills"],
                ["with-games", "Has Boss Game"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterMode(key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  filterMode === key
                    ? "border-blue-500 bg-blue-500/15 text-blue-300"
                    : "border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTopics.map((topic) => {
            const topicLessons = data.lessons.filter(
              (l) => l.topicId === topic.id && l.type !== "map" && l.type !== "interview" && l.type !== "game",
            );
            const completedCount = topicLessons.filter((l) => completedSet.has(l.id)).length;
            const pct =
              topicLessons.length > 0 ? Math.round((completedCount / topicLessons.length) * 100) : 0;

            return (
              <article
                key={topic.id}
                className="flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5 transition hover:border-neutral-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-white">{topic.title}</h3>
                    {topic.gameCount > 0 ? (
                      <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                        Boss Game
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-xs text-neutral-400">
                    {topic.lessonCount} lessons · {topic.interviewCount} recall drills
                  </p>
                  {completedCount > 0 ? (
                    <div className="mt-3">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="mt-1 text-[11px] text-emerald-400">
                        {completedCount}/{topicLessons.length} lessons completed
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/journeys/${topic.id}`}
                    className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Open Journey →
                  </Link>
                  {topic.interviewCount > 0 ? (
                    <Link
                      href={`/practice?topic=${topic.id}`}
                      className="rounded-lg border border-neutral-700 px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
                    >
                      Drill
                    </Link>
                  ) : null}
                  <a
                    href={`${DOCS_URL}${topic.docsUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open static MDX docs"
                    className="rounded-lg border border-neutral-800 p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white"
                  >
                    <BookOpen className="h-4 w-4" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
