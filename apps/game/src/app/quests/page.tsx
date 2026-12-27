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
    if(!res.ok)throw Error();
    setMe((await res.json()) as UserDashboardState);
  }

  useEffect(() => {
    void refresh().catch(()=>setNotice("Journal unavailable."));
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
    } catch {
      setNotice("Unable to refresh the journal. Reload to check your rewards.");
    } finally {
      setClaimingId(null);
    }
  }

  if(!me && notice)return <main className="wrap trial">{notice} <a className="textlink" href="/quests">Retry →</a></main>;
  if (!me) {
    return (
      <main className="mx-auto flex max-w-4xl items-center justify-center px-6 py-24 text-neutral-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span>Loading quests &amp; trophies…</span>
      </main>
    );
  }

  const unlocked = new Set(me.unlockedAchievementIds);
  return (
    <main className="wrap journal">
      <div
        className="chapter"
        style={{ backgroundImage: "url(/art/realm-3.webp)" }}
      >
        <div>
          <div className="eyebrow">
            Level {me.profile.level} · {me.profile.xpTotal} XP
          </div>
          <h1>Traveler’s journal</h1>
          <p>
            {me.mode === "guest" ? (
              <Link href="/auth">
                Sign in to track daily quests and earn rewards ↗
              </Link>
            ) : (
              me.profile.currentStreak +
              " days in a row · Personal best " +
              me.profile.longestStreak
            )}
          </p>
        </div>
      </div>
      <p role="status">{notice}</p>
      <div className="route">
        <section>
          <h2>Today’s quests</h2>
          {me.quests.map((q) => (
            <div key={q.id} className="line">
              <Gift size={18} />
              <span>
                {q.title}
                <small>
                  {q.progress} / {q.target} · {q.rewardXp} XP
                </small>
              </span>
              {q.claimed ? (
                <CheckCircle2 />
              ) : q.progress >= q.target ? (
                <button
                  className="gold"
                  disabled={!!claimingId}
                  onClick={() => handleClaim(q.id)}
                >
                  Claim
                </button>
              ) : (
                <progress max={q.target} value={q.progress} />
              )}
            </div>
          ))}
          <Link href="/review" className="textlink">
            Start daily review →
          </Link>
          {!!me.recentXp.length && (
            <>
              <h2>Recent rewards</h2>
              {me.recentXp.map((x) => (
                <div className="line" key={x.id}>
                  <Zap size={17} />
                  <span>{x.reason.replaceAll("_", " ")}</span>+{x.delta} XP
                </div>
              ))}
            </>
          )}
        </section>
        <aside>
          <h2>
            Honors · {unlocked.size}/{ACHIEVEMENTS.length}
          </h2>
          {ACHIEVEMENTS.map((a) => (
            <div className="line" key={a.id}>
              {unlocked.has(a.id) ? <Trophy size={17} /> : <Lock size={17} />}
              <span>
                {a.title}
                <small>
                  {a.description} · {a.xpBonus} XP
                </small>
              </span>
            </div>
          ))}
        </aside>
      </div>
    </main>
  );
}
