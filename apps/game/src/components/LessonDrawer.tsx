"use client";

import { remember } from "@/lib/world";
import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, X } from "lucide-react";

interface LessonPayload {
  id: string;
  title: string;
  description: string;
  topic: string;
  levels: string[];
  docsUrl: string;
  html: string;
}

export function LessonDrawer({
  lessonId,
  onClose,
  onCompleted,
}: {
  lessonId: string | null;
  onClose: () => void;
  onCompleted?: (lessonId: string, xpAwarded: number) => void;
}) {
  const [lesson, setLesson] = useState<LessonPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);
  const [saveError,report]=useState(false);
  const [markedDone, setMarkedDone] = useState(false);

  useEffect(() => {
    if (!lessonId) {
      setLesson(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setMarkedDone(false);
    report(false);

    const encodedPath = lessonId
      .split("/")
      .map((s) => encodeURIComponent(s))
      .join("/");

    fetch(`/api/lessons/${encodedPath}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load MDX lesson");
        return (await res.json()) as LessonPayload;
      })
      .then((data) => {
        if (!cancelled) setLesson(data);
      })
      .catch((err) => {
        if (!cancelled) setError((err as Error).message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  useEffect(() => {
    if (!lessonId) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [lessonId, onClose]);
  if (!lessonId) return null;

  async function handleComplete() {
    if (!lesson) return;
    report(false);
    setMarking(true);
    try {
      const res = await fetch("/api/lessons/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: lesson.id }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          xpAwarded?: number;
          persisted?: boolean;
        };
        if (!data.persisted) remember("read", lesson.id);
        window.dispatchEvent(new Event("bp:refresh"));
        setMarkedDone(true);
        onCompleted?.(lesson.id, data.xpAwarded ?? 0);
      }
      else report(true);
    } catch {report(true)} finally {
      setMarking(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-3xl flex-col border-l border-neutral-800 bg-neutral-950 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-neutral-800 px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
              {lesson?.topic ?? "Codex Lesson"}
            </p>
            <h2 className="truncate text-base font-bold text-white">
              {lesson?.title ?? lessonId}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {lesson?.docsUrl ? (
              <a
                href={lesson.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 rounded-lg border border-neutral-700 px-2.5 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-900"
              >
                <span>Full note ↗</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lesson drawer"
              className="rounded-lg border border-neutral-800 p-1.5 text-neutral-400 hover:bg-neutral-900 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-12">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-neutral-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              <span>Opening note…</span>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          ) : lesson ? (
            <div
              className="bp-lesson-prose"
              dangerouslySetInnerHTML={{ __html: lesson.html }}
            />
          ) : null}
        </div>

        {lesson ? (
          <div className="flex items-center justify-between gap-3 border-t border-neutral-800 bg-neutral-950 px-5 py-3.5">
            <span role="status" className="text-xs text-neutral-400">{saveError?"Couldn’t save. Try again.":lesson.topic}</span>
            <button
              type="button"
              disabled={marking || markedDone}
              onClick={handleComplete}
              className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                markedDone
                  ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-emerald-600 text-white hover:bg-emerald-500"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{markedDone ? "Completed" : "Complete lesson"}</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
