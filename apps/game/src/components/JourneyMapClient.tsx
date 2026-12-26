"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Brain,
  CheckCircle2,
  Circle,
  ExternalLink,
  Swords,
} from "lucide-react";
import type { ManifestJourney } from "@break-point/content-sdk";
import { LessonDrawer } from "./LessonDrawer";

const DOCS_URL = (process.env.NEXT_PUBLIC_DOCS_URL ?? "http://localhost:3000").replace(/\/$/, "");

export function JourneyMapClient({
  journey,
  topicTitle,
  topicDocsUrl,
}: {
  journey: ManifestJourney;
  topicTitle: string;
  topicDocsUrl: string;
}) {
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [drawerLessonId, setDrawerLessonId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { completedLessonIds?: string[] } | null) => {
        if (d?.completedLessonIds) {
          setCompletedLessons(new Set(d.completedLessonIds));
        }
      })
      .catch(() => {});
  }, []);

  const totalLessons = journey.nodes.filter((n) => n.nodeType === "lesson").length;
  const completedCount = journey.nodes.filter(
    (n) => n.nodeType === "lesson" && completedLessons.has(n.refId),
  ).length;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <Link href="/" className="text-xs text-neutral-400 hover:text-white">
            ← All Journeys
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-white">{journey.title}</h1>
          <p className="mt-1 text-sm text-neutral-400">
            {totalLessons} lessons · {journey.nodes.length - totalLessons} practice &amp; boss checkpoints ·{" "}
            <span className="text-emerald-400">
              {completedCount}/{totalLessons} completed
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/practice?topic=${journey.topicId}`}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Practice {topicTitle} Drills →
          </Link>
          <a
            href={`${DOCS_URL}${topicDocsUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 px-3 py-2 text-xs font-medium hover:bg-neutral-900"
          >
            <span>Open Map in Codex</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Vertical Journey Roadmap */}
      <ol className="relative space-y-3 border-l border-neutral-800 pl-6">
        {journey.nodes.map((node, idx) => {
          const isLesson = node.nodeType === "lesson";
          const isDrill = node.nodeType === "interview_drill";
          const isGame = node.nodeType === "game_encounter" || node.nodeType === "boss";
          const isDone = isLesson && completedLessons.has(node.refId);

          const gameId = isGame ? node.refId.split(":")[0] : null;

          return (
            <li
              key={node.id}
              className={`relative rounded-2xl border p-4 transition ${
                node.nodeType === "boss"
                  ? "border-amber-500/40 bg-amber-950/20"
                  : isDone
                    ? "border-emerald-500/30 bg-emerald-950/10"
                    : "border-neutral-800 bg-neutral-900/40"
              }`}
            >
              {/* Timeline dot */}
              <span
                className={`absolute -left-[33px] top-5 flex h-4 w-4 items-center justify-center rounded-full border ${
                  isDone
                    ? "border-emerald-500 bg-emerald-500 text-neutral-950"
                    : node.nodeType === "boss"
                      ? "border-amber-400 bg-amber-500 text-neutral-950"
                      : "border-neutral-700 bg-neutral-950"
                }`}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 text-neutral-400">
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : isDrill ? (
                      <Brain className="h-5 w-5 text-purple-400" />
                    ) : isGame ? (
                      <Swords className="h-5 w-5 text-amber-400" />
                    ) : (
                      <Circle className="h-5 w-5 text-neutral-600" />
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      Step {idx + 1} · {node.nodeType.replace("_", " ")}
                    </div>
                    <h2 className="font-semibold text-white">{node.title}</h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isLesson ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setDrawerLessonId(node.refId)}
                        className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-blue-400" />
                        <span>Read Here</span>
                      </button>
                      <Link
                        href={`/practice?lesson=${encodeURIComponent(node.refId)}`}
                        className="rounded-lg bg-blue-600/20 px-3 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-600/30"
                      >
                        Quiz Me
                      </Link>
                    </>
                  ) : null}

                  {isDrill ? (
                    <Link
                      href={`/practice?interview=${encodeURIComponent(node.refId)}`}
                      className="rounded-lg bg-purple-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-500"
                    >
                      Start Recall Drill →
                    </Link>
                  ) : null}

                  {isGame && gameId ? (
                    <Link
                      href={`/games/${encodeURIComponent(gameId)}`}
                      className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-neutral-950 hover:bg-amber-400"
                    >
                      Enter Battle →
                    </Link>
                  ) : null}

                  {node.docsUrl ? (
                    <a
                      href={`${DOCS_URL}${node.docsUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in static Codex"
                      className="rounded-lg border border-neutral-800 p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <LessonDrawer
        lessonId={drawerLessonId}
        onClose={() => setDrawerLessonId(null)}
        onCompleted={(id) => {
          setCompletedLessons((prev) => new Set([...prev, id]));
        }}
      />
    </main>
  );
}
