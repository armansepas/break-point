"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Heart,
  Lock,
  RotateCcw,
  ShieldAlert,
  Swords,
  Trophy,
  Zap,
} from "lucide-react";
import type { PublicChallenge } from "@/lib/manifest";
import { LessonDrawer } from "./LessonDrawer";

const DOCS_URL = (process.env.NEXT_PUBLIC_DOCS_URL ?? "http://localhost:3000").replace(/\/$/, "");

export interface PublicEncounter {
  id: string;
  title: string;
  subtitle?: string;
  boss: boolean;
  monster: { name: string; emoji: string; taunt?: string };
  challenges: PublicChallenge[];
}

export interface PublicGameCartridge {
  game_id: string;
  title: string;
  topic: string;
  encounters: PublicEncounter[];
}

interface BattleGrade {
  isCorrect: boolean;
  xpAwarded: number;
  correctOptionIndex?: number;
  explanation?: string | null;
}

export function BattleArena({ game }: { game: PublicGameCartridge }) {
  const [clearedIds, setClearedIds] = useState<string[]>([]);
  const [activeEncIdx, setActiveEncIdx] = useState<number | null>(null);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [monsterHp, setMonsterHp] = useState(0);
  const [combo, setCombo] = useState(0);
  const [totalXp, setTotalXp] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [grade, setGrade] = useState<BattleGrade | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [drawerLessonId, setDrawerLessonId] = useState<string | null>(null);
  const [hitFlash, setHitFlash] = useState<"monster" | "hero" | null>(null);

  const activeEncounter = activeEncIdx !== null ? game.encounters[activeEncIdx] : null;
  const activeChallenge = activeEncounter ? activeEncounter.challenges[challengeIdx] : null;

  function startEncounter(idx: number) {
    const enc = game.encounters[idx];
    setActiveEncIdx(idx);
    setChallengeIdx(0);
    setHearts(3);
    setMonsterHp(enc.challenges.length);
    setCombo(0);
    setSelectedOpt(null);
    setGrade(null);
    setHitFlash(null);
  }

  function isUnlocked(idx: number) {
    if (idx === 0) return true;
    const enc = game.encounters[idx];
    if (enc.boss) {
      // Boss unlocks when all non-boss encounters are cleared
      return game.encounters
        .filter((e) => !e.boss)
        .every((e) => clearedIds.includes(e.id));
    }
    return clearedIds.includes(game.encounters[idx - 1].id);
  }

  async function handleAttack(optIdx: number) {
    if (!activeChallenge || submitting || grade) return;
    setSelectedOpt(optIdx);
    setSubmitting(true);
    try {
      const res = await fetch("/api/challenges/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId: activeChallenge.id,
          action: "grade",
          selectedOptionIndex: optIdx,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as BattleGrade;
        setGrade(data);
        if (data.isCorrect) {
          setHitFlash("monster");
          setMonsterHp((hp) => Math.max(0, hp - 1));
          setCombo((c) => c + 1);
          const mult = Math.min(1.5, 1 + combo * 0.1);
          setTotalXp((x) => x + Math.round(data.xpAwarded * mult));
        } else {
          setHitFlash("hero");
          setHearts((h) => Math.max(0, h - 1));
          setCombo(0);
        }
        setTimeout(() => setHitFlash(null), 450);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleContinue() {
    if (!activeEncounter) return;
    if (hearts <= 0) {
      startEncounter(activeEncIdx!);
      return;
    }
    if (monsterHp <= 0 || challengeIdx + 1 >= activeEncounter.challenges.length) {
      if (!clearedIds.includes(activeEncounter.id)) {
        setClearedIds((prev) => [...prev, activeEncounter.id]);
        setTotalXp((x) => x + (activeEncounter.boss ? 100 : 50));
      }
      setActiveEncIdx(null);
      return;
    }
    setChallengeIdx((i) => i + 1);
    setSelectedOpt(null);
    setGrade(null);
  }

  // Map view when no encounter is active
  if (!activeEncounter || !activeChallenge) {
    const allCleared = game.encounters.every((e) => clearedIds.includes(e.id));
    return (
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-800 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Boss Battle Cartridge · {game.topic}
            </p>
            <h1 className="mt-1 text-3xl font-bold text-white">{game.title}</h1>
            <p className="mt-1 text-sm text-neutral-400">
              Clear every encounter to unlock the Boss. Every wrong hit costs a heart and opens the linked MDX lesson.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-sm font-bold text-blue-300">
              <Zap className="h-4 w-4" />
              {totalXp} Run XP
            </span>
            <Link
              href="/games"
              className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs font-medium hover:bg-neutral-900"
            >
              All Cartridges
            </Link>
          </div>
        </div>

        {allCleared ? (
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5">
            <div className="flex items-center gap-3">
              <Trophy className="h-8 w-8 text-amber-400" />
              <div>
                <div className="font-bold text-amber-200">Cartridge Conquered!</div>
                <div className="text-xs text-amber-300/80">
                  You defeated every encounter including the Boss for {totalXp} XP.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setClearedIds([])}
              className="flex items-center gap-1 rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Run</span>
            </button>
          </div>
        ) : null}

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {game.encounters.map((enc, idx) => {
            const cleared = clearedIds.includes(enc.id);
            const unlocked = isUnlocked(idx);
            return (
              <div
                key={enc.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 transition ${
                  enc.boss
                    ? "border-amber-500/40 bg-gradient-to-br from-amber-950/30 to-neutral-900/80"
                    : "border-neutral-800 bg-neutral-900/50"
                } ${!unlocked ? "opacity-55" : ""}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{enc.monster.emoji}</span>
                    {cleared ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Cleared
                      </span>
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs text-neutral-400">
                        <Lock className="h-3.5 w-3.5" /> Locked
                      </span>
                    ) : (
                      <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-blue-300">
                        {enc.boss ? "BOSS" : `Encounter ${idx + 1}`}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-white">{enc.title}</h2>
                  {enc.subtitle ? (
                    <p className="mt-1 text-xs text-neutral-400">{enc.subtitle}</p>
                  ) : null}
                  <p className="mt-3 text-xs italic text-neutral-400">
                    {enc.monster.name}: &ldquo;{enc.monster.taunt}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-neutral-400">
                    {enc.challenges.length} HP · +{enc.boss ? 100 : 50} clear bonus
                  </span>
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => startEncounter(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                      unlocked
                        ? enc.boss
                          ? "bg-amber-500 text-neutral-950 hover:bg-amber-400"
                          : "bg-blue-600 text-white hover:bg-blue-500"
                        : "cursor-not-allowed bg-neutral-800 text-neutral-500"
                    }`}
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>{cleared ? "Rematch" : "Fight"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Turn-Based Battle View
  const maxHp = activeEncounter.challenges.length;
  const defeated = hearts <= 0;
  const victory = !defeated && grade !== null && (monsterHp <= 0 || challengeIdx + 1 >= maxHp);

  return (
    <div className="mx-auto max-w-3xl">
      {/* Battle Stage Header */}
      <div className="mb-6 rounded-2xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Player Hearts */}
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1 rounded-xl border px-3 py-1.5 transition ${
                hitFlash === "hero"
                  ? "border-rose-500 bg-rose-500/20"
                  : "border-neutral-800 bg-neutral-900"
              }`}
            >
              {[0, 1, 2].map((h) => (
                <Heart
                  key={h}
                  className={`h-4 w-4 ${
                    h < hearts ? "fill-rose-500 text-rose-500" : "text-neutral-700"
                  }`}
                />
              ))}
            </div>
            {combo >= 2 ? (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300">
                Combo ×{combo}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setActiveEncIdx(null)}
            className="text-xs text-neutral-400 hover:text-white"
          >
            ← Retreat to Map
          </button>
        </div>

        {/* Monster Arena */}
        <div className="mt-6 flex flex-col items-center text-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-2xl border text-5xl transition ${
              hitFlash === "monster"
                ? "scale-90 border-emerald-500 bg-emerald-500/20"
                : "border-neutral-800 bg-neutral-900"
            }`}
          >
            {activeEncounter.monster.emoji}
          </div>
          <h2 className="mt-3 text-lg font-bold text-white">
            {activeEncounter.monster.name}{" "}
            <span className="text-xs font-normal text-neutral-400">({activeEncounter.title})</span>
          </h2>
          <div className="mt-3 w-full max-w-sm">
            <div className="mb-1 flex justify-between text-xs text-neutral-400">
              <span>Monster HP</span>
              <span>
                {monsterHp} / {maxHp}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-800">
              <div
                className="h-full rounded-full bg-rose-500 transition-all duration-300"
                style={{ width: `${Math.round((monsterHp / maxHp) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Prompt & Attack Options */}
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
        <div className="flex items-center justify-between text-xs text-neutral-400">
          <span>
            Turn {challengeIdx + 1} of {maxHp} · {activeChallenge.difficulty.toUpperCase()}
          </span>
          {activeChallenge.lessonId ? (
            <button
              type="button"
              onClick={() => setDrawerLessonId(activeChallenge.lessonId)}
              className="flex items-center gap-1 text-blue-400 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Study Lesson</span>
            </button>
          ) : null}
        </div>

        <h3 className="mt-4 text-base font-semibold text-white">{activeChallenge.prompt}</h3>

        {activeChallenge.code ? (
          <pre className="mt-3 overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-xs text-neutral-200">
            <code>{activeChallenge.code}</code>
          </pre>
        ) : null}

        <div className="mt-5 grid gap-2.5">
          {(activeChallenge.options ?? []).map((opt, idx) => {
            const isSel = selectedOpt === idx;
            const isRight = grade?.correctOptionIndex === idx;
            let cls =
              "border-neutral-800 bg-neutral-950 text-neutral-200 hover:border-blue-500/60";
            if (grade) {
              if (isRight) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-200";
              else if (isSel && !grade.isCorrect) cls = "border-rose-500 bg-rose-500/15 text-rose-200";
              else cls = "border-neutral-800/50 bg-neutral-950/40 text-neutral-500";
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={submitting || Boolean(grade)}
                onClick={() => handleAttack(idx)}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${cls}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 text-xs font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="font-mono text-xs sm:text-sm">{opt}</span>
              </button>
            );
          })}
        </div>

        {grade ? (
          <div
            className={`mt-5 rounded-xl border p-4 ${
              grade.isCorrect
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-rose-500/40 bg-rose-500/10"
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {grade.isCorrect ? (
                <>
                  <Swords className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-200">Direct Hit! -1 Monster HP (+{grade.xpAwarded} XP)</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                  <span className="text-rose-200">
                    {defeated ? "Out of hearts! Study the lesson and retry." : "Ouch! Lost 1 heart."}
                  </span>
                </>
              )}
            </div>
            {grade.explanation ? (
              <p className="mt-2 text-sm text-neutral-200">{grade.explanation}</p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {activeChallenge.lessonId ? (
                  <button
                    type="button"
                    onClick={() => setDrawerLessonId(activeChallenge.lessonId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-blue-400" />
                    <span>Open Lesson Drawer</span>
                  </button>
                ) : null}
                {activeChallenge.docsUrl ? (
                  <a
                    href={`${DOCS_URL}${activeChallenge.docsUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800"
                  >
                    <span>Codex</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleContinue}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                {defeated
                  ? "Retry Encounter"
                  : victory
                    ? "Claim Victory →"
                    : "Next Turn →"}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <LessonDrawer lessonId={drawerLessonId} onClose={() => setDrawerLessonId(null)} />
    </div>
  );
}
