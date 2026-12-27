"use client";
import { saveGrade } from "@/lib/mistakes";
import { displayChoices } from "@/lib/choices";
import { RecallAnswer } from "./RecallAnswer";

import { Player } from "./Navbar";
import { useState, useContext, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Eye,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import type { PublicChallenge } from "@/lib/manifest";
import { LessonDrawer } from "./LessonDrawer";

const DOCS_URL = (
  process.env.NEXT_PUBLIC_DOCS_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

interface GradeResponse {
  persisted: boolean;
  guest?: boolean;
  saveFailed?: boolean;
  isCorrect: boolean;
  xpAwarded: number;
  newlyUnlocked: string[];
  correctOptionIndex?: number;
  explanation?: string | null;
  answerMarkdown?: string | null;
  lessonId?: string | null;
  lessonTitle?: string | null;
  docsUrl?: string | null;
}

const DIFF_STYLE: Record<string, string> = {
  easy: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  medium: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  hard: "border-purple-500/30 bg-purple-500/10 text-purple-300",
  expert: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  boss: "border-amber-500/40 bg-amber-500/15 text-amber-300",
};

export function PracticeSession({
  title,
  subtitle,
  challenges,
  expectedOwner,
}: {
  title: string;
  subtitle?: string;
  challenges: PublicChallenge[];
  expectedOwner?: string | null;
}) {
  const [index, setIndex] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealedAnswer, setRevealedAnswer] = useState<string | null>(null);
  const [grade, setGrade] = useState<GradeResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [drawerLessonId, setDrawerLessonId] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const owner=useContext(Player);
  const [error,report]=useState("");
  const [key,setKey]=useState("");
  useEffect(()=>{
    if(!owner || location.pathname!=="/practice") return;
    const storageKey=owner+":practice:"+location.search;
    setKey(storageKey);
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey)||"null");
      if(saved && saved.deck===JSON.stringify(challenges.map(c=>c.id)) && Number.isInteger(saved.index) && saved.index>0 && saved.index<challenges.length){
        setIndex(saved.index);
        setCorrectCount(saved.correct);
        setCombo(saved.combo);
        setSessionXp(saved.xp);
      }
    }catch{}
  },[owner,challenges]);
  if (challenges.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-900/40 p-10 text-center">
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <p className="mt-2 text-sm text-neutral-400">
          No challenges matched this filter yet. Pick another topic or launch
          the Daily Review queue.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/review"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Open Daily Review
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-medium hover:bg-neutral-900"
          >
            Back to Journeys
          </Link>
        </div>
      </div>
    );
  }

  const finished = index >= challenges.length;
  const current = challenges[index];

  if (finished) {
    const accuracy = Math.round((correctCount / challenges.length) * 100);
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-emerald-500/30 bg-neutral-900/60 p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <Sparkles className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-white">
          Session Complete!
        </h1>
        <p className="mt-1 text-sm text-neutral-400">{title}</p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
            <div className="text-2xl font-bold text-blue-400">+{sessionXp}</div>
            <div className="text-xs text-neutral-400">XP Earned</div>
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
            <div className="text-2xl font-bold text-emerald-400">
              {accuracy}%
            </div>
            <div className="text-xs text-neutral-400">Accuracy</div>
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
            <div className="text-2xl font-bold text-amber-400">
              {correctCount}/{challenges.length}
            </div>
            <div className="text-xs text-neutral-400">Mastered</div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setSessionXp(0);
              setCorrectCount(0);
              setCombo(0);
              setSelectedOption(null);
              setRevealedAnswer(null);
              setGrade(null);
              setStartedAt(Date.now());
            }}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-700 px-4 py-2 text-sm font-medium hover:bg-neutral-900"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay Set</span>
          </button>
          <a className="textlink" href="/mistakes">Retry mistakes →</a>
          <Link
            href="/"
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Back to Journeys →
          </Link>
        </div>
      </div>
    );
  }

  async function handleSelectMcq(optIdx: number) {
    if (submitting || grade) return;
    setSelectedOption(optIdx);
    report("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/challenges/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedOwner,
          challengeId: current.id,
          action: "grade",
          selectedOptionIndex: optIdx,
          responseMs: Date.now() - startedAt,
        }),
      });
      if (res.status === 409) return window.location.reload();
      if (res.ok) {
        const data = (await res.json()) as GradeResponse;
        setGrade({ ...data, saveFailed: !saveGrade(current.id, data) });
        if (data.isCorrect) {
          setCorrectCount((c) => c + 1);
          setCombo((c) => c + 1);
          setSessionXp((x) => x + data.xpAwarded);
        } else {
          setCombo(0);
        }
      }
      if(!res.ok) throw Error();
    } catch {
      report("No result received. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRevealRecall() {
    if (submitting || revealedAnswer !== null) return;
    report("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/challenges/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedOwner,
          challengeId: current.id,
          action: "reveal",
        }),
      });
      if (res.status === 409) return window.location.reload();
      if (res.ok) {
        const data = (await res.json()) as { answerMarkdown?: string };
        setRevealedAnswer(data.answerMarkdown ?? "No model answer recorded.");
      }
      if(!res.ok) throw Error();
    } catch {
      report("No result received. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRateRecall(rating: 1 | 2 | 3 | 4) {
    if (submitting || grade) return;
    report("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/challenges/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedOwner,
          challengeId: current.id,
          action: "grade",
          selfRating: rating,
          responseMs: Date.now() - startedAt,
        }),
      });
      if (res.status === 409) return window.location.reload();
      if (res.ok) {
        const data = (await res.json()) as GradeResponse;
        setGrade({ ...data, saveFailed: !saveGrade(current.id, data) });
        if (data.isCorrect) {
          setCorrectCount((c) => c + 1);
          setCombo((c) => c + 1);
          setSessionXp((x) => x + data.xpAwarded);
        } else {
          setCombo(0);
        }
      }
      if(!res.ok) throw Error();
    } catch {
      report("No result received. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleNext() {
    if(key)try{
      if(index+1===challenges.length)localStorage.removeItem(key);
      else localStorage.setItem(key,JSON.stringify({deck:JSON.stringify(challenges.map(c=>c.id)),index:index+1,correct:correctCount,combo,xp:sessionXp}));
    }catch{report("Device storage unavailable. Keep this tab open to finish the set.")}
    window.scrollTo(0,0);
    setIndex((i) => i + 1);
    setSelectedOption(null);
    setRevealedAnswer(null);
    setGrade(null);
    setStartedAt(Date.now());
  }

  const pct = Math.round(((index + (grade ? 1 : 0)) / challenges.length) * 100);

  return (
    <div className="study mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">{title}</h1>
          {subtitle ? (
            <p className="text-xs text-neutral-400">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2 text-xs">
          {combo >= 2 ? (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-bold text-amber-300">
              Combo ×{combo}
            </span>
          ) : null}
          <span className="flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 font-semibold text-blue-300">
            <Zap className="h-3.5 w-3.5" />+{sessionXp} XP
          </span>
          <span className="text-neutral-400">
            {index + 1} / {challenges.length}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-neutral-900">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Challenge card */}
      <div className="study-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                DIFF_STYLE[current.difficulty] ??
                "border-neutral-700 text-neutral-300"
              }`}
            >
              {current.difficulty}
            </span>
            <span className="rounded-full border border-neutral-800 bg-neutral-950 px-2.5 py-0.5 text-[11px] text-neutral-400">
              {current.sourceType === "game_mcq" ? "Multiple Choice" : "Recall"}
            </span>
            <span className="text-xs font-semibold text-blue-400">
              +{current.xpReward} XP
            </span>
          </div>

          {current.lessonId ? (
            <button
              type="button"
              onClick={() => setDrawerLessonId(current.lessonId)}
              className="flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-1 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-400" />
              <span>Read lesson</span>
            </button>
          ) : null}
        </div>

        {current.lessonTitle && <p className="mt-4 text-sm font-medium">{current.lessonTitle}</p>}
        {current.setup && <p className="my-3 text-sm leading-relaxed">{current.setup}</p>}
        <h2 className="mt-5 whitespace-pre-wrap text-lg font-semibold leading-relaxed text-white">
          {current.prompt}
        </h2>

        {current.code ? (
          <pre className="mt-4 overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-xs leading-relaxed text-neutral-200">
            <code>{current.code}</code>
          </pre>
        ) : null}

        {current.hint && !grade && (
          <details key={current.id} className="my-4">
            <summary>Hint</summary>
            <p>{current.hint}</p>
          </details>
        )}
        {error && <p role="alert">{error}</p>}
        {!grade && !!current.options?.length && <p className="text-sm">Select one answer to check it.</p>}
        {/* MCQ Interaction */}
        {current.sourceType === "game_mcq" && current.options ? (
          <div className="mt-6 grid gap-3 choices">
            {displayChoices(current.id, current.options).map(({ label: opt, index: idx }, position) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = grade?.correctOptionIndex === idx;
              let cls =
                "border-neutral-800 bg-neutral-950/70 text-neutral-200 hover:border-blue-500/60 hover:bg-neutral-900";
              if (grade) {
                if (isCorrectOption) {
                  cls = "border-emerald-500 bg-emerald-500/15 text-emerald-200";
                } else if (isSelected && !grade.isCorrect) {
                  cls = "border-rose-500 bg-rose-500/15 text-rose-200";
                } else {
                  cls =
                    "border-neutral-800/60 bg-neutral-950/40 text-neutral-500";
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submitting || Boolean(grade)}
                  onClick={() => handleSelectMcq(idx)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition ${cls}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 text-xs font-bold">
                    {String.fromCharCode(65 + position)}
                  </span>
                  <span className="font-mono text-xs sm:text-sm">{opt}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Interview Recall Interaction */}
        {current.sourceType === "interview_recall" ? (
          <div className="mt-6">
            {revealedAnswer === null ? (
              <div className="rounded-xl border border-dashed border-neutral-700 bg-neutral-950/50 p-5 text-center">
                <p className="text-sm text-neutral-400">
                  Explain what happens and why. Give one example, then reveal the answer and rate your recall.
                </p>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleRevealRecall}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  <Eye className="h-4 w-4" />
                  <span>Reveal answer</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Compare your answer
                  </div>
                  <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-neutral-200">
                    <RecallAnswer answer={revealedAnswer} card={current} />
                  </div>
                </div>

                {!grade ? (
                  <div>
                    <p className="mb-2 text-xs font-medium text-neutral-400">
                      How well did you recall it?
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {[
                        {
                          r: 1 as const,
                          label: "Again",
                          sub: "10m",
                          cls: "border-rose-500/40 text-rose-300 hover:bg-rose-500/15",
                        },
                        {
                          r: 2 as const,
                          label: "Hard",
                          sub: "12h",
                          cls: "border-amber-500/40 text-amber-300 hover:bg-amber-500/15",
                        },
                        {
                          r: 3 as const,
                          label: "Good",
                          sub: "1d+",
                          cls: "border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15",
                        },
                        {
                          r: 4 as const,
                          label: "Easy",
                          sub: "4d+",
                          cls: "border-blue-500/40 text-blue-300 hover:bg-blue-500/15",
                        },
                      ].map((btn) => (
                        <button
                          key={btn.r}
                          type="button"
                          disabled={submitting}
                          onClick={() => handleRateRecall(btn.r)}
                          className={`rounded-xl border bg-neutral-950 px-3 py-2.5 text-center transition ${btn.cls}`}
                        >
                          <div className="text-sm font-bold">{btn.label}</div>
                          <div className="text-[11px] opacity-75">
                            {btn.sub}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        ) : null}

        {grade?.saveFailed && <p role="alert">This attempt could not be saved to your notebook.</p>}
        {/* Result feedback & lesson links */}
        {grade ? (
          <div
            className={`mt-6 rounded-xl border p-4 ${
              grade.isCorrect
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-rose-500/40 bg-rose-500/10"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                {grade.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-400" />
                )}
                <span
                  className={
                    grade.isCorrect ? "text-emerald-200" : "text-rose-200"
                  }
                >
                  {grade.isCorrect
                    ? `Nice! +${grade.xpAwarded} XP`
                    : "Review the explanation and try the lesson example"}
                </span>
              </div>
              {!grade.persisted ? (
                <Link
                  href="/auth"
                  className="text-xs text-blue-300 hover:underline"
                >
                  Sign in to save progress →
                </Link>
              ) : null}
            </div>

            {grade.explanation ? (
              <p className="mt-2 text-sm text-neutral-200">
                {grade.explanation}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {current.lessonId ? (
                  <button
                    type="button"
                    onClick={() => setDrawerLessonId(current.lessonId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-blue-400" />
                    <span>
                      Read in Drawer: {current.lessonTitle ?? current.lessonId}
                    </span>
                  </button>
                ) : null}
                {current.docsUrl ? (
                  <a
                    href={`${DOCS_URL}${current.docsUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
                  >
                    <span>Open lesson section</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
              >
                <span>
                  {index + 1 >= challenges.length
                    ? "Finish Session"
                    : "Next Challenge"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <LessonDrawer
        lessonId={drawerLessonId}
        onClose={() => setDrawerLessonId(null)}
      />
    </div>
  );
}
