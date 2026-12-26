"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Gift, Loader2, Lock, Trophy, Zap } from "lucide-react";
import { ACHIEVEMENTS } from "@break-point/db/gamification";
import type { UserDashboardState } from "@/lib/progress-service";

export default function QuestsPage() {
  const [me, setMe] = useState<UserDashboardState | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/api/me");
    if (res.ok) setMe((await res.json()) as UserDashboardState);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function handleClaim(questId: string) {
    setClaimingId(questId);
    setNotice(null);
    try {
      const res = await fetch("/api/quests/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questId }),
      });
      const data = (await res.json()) as { xpAwarded?: number; error?: string };
      if (res.ok) {
        setNotice(`Claimed +${data.xpAwarded ?? 0} XP!`);
        await refresh();
      } else {
        setNotice(data.error ?? "Unable to claim reward");
      }
    } finally {
      setClaimingId(null);
    }
  }

  if (!me) {
    return (
      <main className="mx-auto flex max-w-4xl items-center justify-center px-6 py-24 text-neutral-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span>Loading quests &amp; trophies…</span>
      </main>
    );
  }

  const unlockedSet = new Set(me.unlockedAchievementIds);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Progression Hub
          </p>
          <h1 className="mt-1 text-3xl font-bold text-white">Quests, Trophies &amp; XP Ledger</h1>
        </div>
        {me.mode !== "authenticated" ? (
          <Link
            href="/auth"
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Sign in to save &amp; claim rewards →
          </Link>
        ) : null}
      </div>

      {notice ? (
        <div className="mt-4 rounded-xl border border-blue-500/40 bg-blue-500/10 px-4 py-3 text-sm text-blue-200">
          {notice}
        </div>
      ) : null}

      {/* Daily Quests */}
      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Gift className="h-5 w-5 text-emerald-400" />
          <span>Active Daily Quests</span>
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {me.quests.map((q) => {
            const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
            const ready = q.progress >= q.target && !q.claimed;
            return (
              <div
                key={q.id}
                className="flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-wider text-neutral-500">{q.kind}</span>
                    <span className="font-bold text-amber-300">+{q.rewardXp} XP</span>
                  </div>
                  <h3 className="mt-2 font-semibold text-white">{q.title}</h3>
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs text-neutral-400">
                      <span>Progress</span>
                      <span>
                        {q.progress} / {q.target}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-800">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  {q.claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" /> Claimed
                    </span>
                  ) : ready ? (
                    <button
                      type="button"
                      disabled={claimingId === q.id}
                      onClick={() => handleClaim(q.id)}
                      className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      {claimingId === q.id ? "Claiming…" : `Claim +${q.rewardXp} XP`}
                    </button>
                  ) : (
                    <span className="text-xs text-neutral-500">In progress</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trophy Room */}
      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Trophy className="h-5 w-5 text-amber-400" />
          <span>
            Achievements ({me.unlockedAchievementIds.length}/{ACHIEVEMENTS.length})
          </span>
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedSet.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-5 ${
                  unlocked
                    ? "border-amber-500/40 bg-amber-950/20"
                    : "border-neutral-800 bg-neutral-900/30 opacity-60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{ach.icon}</span>
                  {unlocked ? (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Unlocked
                    </span>
                  ) : (
                    <Lock className="h-4 w-4 text-neutral-500" />
                  )}
                </div>
                <h3 className="mt-3 font-bold text-white">{ach.title}</h3>
                <p className="mt-1 text-xs text-neutral-400">{ach.description}</p>
                <div className="mt-3 text-xs font-semibold text-amber-300">+{ach.xpBonus} XP bonus</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent XP Ledger */}
      {me.recentXp.length > 0 ? (
        <section className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Zap className="h-5 w-5 text-blue-400" />
            <span>Recent XP Ledger</span>
          </h2>
          <div className="mt-4 divide-y divide-neutral-800 rounded-2xl border border-neutral-800 bg-neutral-900/40">
            {me.recentXp.map((row) => (
              <div key={row.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="text-neutral-300">{row.reason.replace("_", " ")}</span>
                <span className="font-bold text-blue-400">+{row.delta} XP</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
