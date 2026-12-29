"use client";
import { useContext, useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Profile, ReturnLink } from "@/components/Navbar";
import { regions } from "@/lib/world";
import { readGuest, recovered, type Entry } from "@/lib/mistakes";
import { summarizeProgress, type ProgressCatalog } from "@/lib/player-progress";

type Summary = ReturnType<typeof summarizeProgress>;
async function get<T>(path: string): Promise<T> {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) throw Error();
  return response.json();
}
function Line({
  href,
  label,
  value,
}: {
  href: string;
  label: string;
  value: string | number;
}) {
  return (
    <a className="ledger-row" href={href}>
      <span>{label}</span>
      <b>{value}</b>
      <ChevronRight size={16} />
    </a>
  );
}
function fraction(t: { count: number; total: number }) {
  return t.count + " / " + t.total;
}
function Route({ row }: { row: Summary["arenas"][number] }) {
  const stages = Array.from(
    { length: row.total / 3 },
    (_, i) => row.checks.slice(i * 3, i * 3 + 3).filter(Boolean).length,
  );
  const complete = stages.filter((n) => n === 3).length;
  return (
    <a className="seal-route" href={row.href}>
      <div>
        <b>{row.name}</b>
        <span>
          {complete} / {stages.length} stages
        </span>
        <ChevronRight size={16} />
      </div>
      <div className="route-marks" aria-hidden>
        {stages.map((value, i) => (
          <i
            key={i}
            data-count={value}
            title={"Stage " + (i + 1) + " · " + value + "/3"}
          >
            <span style={{ width: (value / 3) * 100 + "%" }} />
          </i>
        ))}
      </div>
      <small>
        {fraction(row)} main seals · {fraction(row.bonus)} patrol seals
      </small>
    </a>
  );
}
export function Progress({ catalog }: { catalog: ProgressCatalog }) {
  const me = useContext(Profile);
  const [data, set] = useState<{
    summary: Summary;
    pending: number;
    recovered: number;
    owner: string | null;
    incident: number;
  }>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!me) return;
    let seq = 0;
    function hide() {
      seq++;
      set(undefined);
    }
    async function load() {
      hide();
      if (document.hidden) return;
      const ticket = seq;
      try {
        const [save, book] = await Promise.all([
          get<{ owner: string | null; marks: string[] }>("/api/adventure"),
          get<{ owner: string | null; entries: Entry[] }>(
            "/api/mistakes?summary=1",
          ),
        ]);
        if (ticket !== seq) return;
        if (save.owner !== book.owner) throw Error();
        const summary = summarizeProgress(catalog, me!, save, localStorage);
        const entries =
          book.owner === null ? readGuest(localStorage) : book.entries;
        const fixed = entries.filter(recovered).length;
        const scope = save.owner
          ? "bp:play:user:" + save.owner
          : "bp:play:guest";
        set({
          summary,
          owner: save.owner,
          pending: entries.length - fixed,
          recovered: fixed,
          incident: Number(localStorage.getItem(scope + ":inc-042")),
        });
        fail(false);
      } catch {
        if (ticket === seq) fail(true);
      }
    }
    void load();
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", load);
    document.addEventListener("visibilitychange", load);
    return () => {
      seq++;
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", load);
      document.removeEventListener("visibilitychange", load);
    };
  }, [catalog, me]);
  if (failed || me === null)
    return (
      <main className="wrap trial" role="alert">
        Couldn’t load your progress.{" "}
        <a className="textlink" href="/progress">
          Try again →
        </a>
      </main>
    );
  if (!me || !data || data.owner !== (me.user?.id ?? null))
    return (
      <main className="wrap trial" role="status">
        Opening your progress…
      </main>
    );
  const { summary: s, pending, incident } = data;
  const { profile: p } = me;
  const trials = s.trials.flat();
  const mainSeals = s.arenas.reduce((n, row) => n + row.count, 0);
  const mainTotal = s.arenas.reduce((n, row) => n + row.total, 0);
  const active = s.lessons
    .filter((l) => l.count > 0)
    .sort((a, b) => Number(a.count === a.total) - Number(b.count === b.total));
  const ready = me.quests.filter(
    (q) => !q.claimed && q.progress >= q.target,
  ).length;
  const next = me.dueReviewsCount
    ? ["Review due cards", "/review"]
    : pending
      ? ["Retry missed questions", "/mistakes"]
      : ready
        ? ["Claim quest rewards", "/quests"]
        : s.drift.count < s.drift.total
          ? [s.drift.count ? "Continue Driftline" : "Start Driftline", "/world"]
          : ["Choose a game", "/play"];
  const region = s.trials.findIndex((r) => r.some((v) => !v));
  return (
    <main className="wrap progress-page">
      <header>
        <div>
          <p>
            {me.user
              ? me.user.name + " · Level " + p.level
              : "Guest · Saved on this device"}
          </p>
          <h1>Your progress</h1>
        </div>
        <div className="progress-actions">
          <a className="gold" href={next[1]}>
            {next[0]} →
          </a>
          <ReturnLink except={next[1]} />
        </div>
      </header>
      <dl>
        <div>
          <dt>Lessons read</dt>
          <dd>{fraction(s.reading)}</dd>
        </div>
        <div>
          <dt>Trials cleared</dt>
          <dd>
            {trials.filter(Boolean).length} / {trials.length}
          </dd>
        </div>
        <div>
          <dt>Arena seals</dt>
          <dd>
            {mainSeals} / {mainTotal}
          </dd>
        </div>
        <div>
          <dt>Questions to retry</dt>
          <dd>{pending}</dd>
        </div>
      </dl>
      <div className="log-columns">
        <div>
          <section className="route-chart">
            <h2>Language arenas</h2>
            <p>Each segment is one stage. Three main seals fill it.</p>
            {s.arenas.map((row) => (
              <Route row={row} key={row.href} />
            ))}
          </section>
          <section>
            <h2>Driftline</h2>
            <Line href="/world" label="Circuits and amber" value={fraction(s.drift)} />
            <Line href="/world?track=bosses" label="Boss hunts and weapons" value={fraction(s.hunts)} />
          </section>
          <section>
            <h2>Exercise archive</h2>
            <Line
              href="/world?track=order"
              label="Order 42 · Guided workshops"
              value={fraction(s.receipt)}
            />
            <Line
              href="/world?track=map"
              label="All workshops"
              value={fraction(s.workshops)}
            />
            <Line
              href="/world?track=hunt"
              label="District guards"
              value={fraction(s.city)}
            />
            <Line
              href="/world?track=hunt"
              label="Road drills"
              value={fraction(s.roads)}
            />
            <Line
              href="/incidents"
              label="On call · This device"
              value={
                ["Investigate", "Replay", "Recover", "Resolved"][incident] ??
                "Investigate"
              }
            />
          </section>
          <section>
            <h2>Arcade</h2>
            <Line
              href="/arcade/beacon"
              label="Beacon keeper"
              value={
                s.beacons.count === s.beacons.total
                  ? "Lightkeeper"
                  : fraction(s.beacons)
              }
            />
            <Line
              href="/arcade/dispatch"
              label="Night dispatch"
              value={
                s.deliveries.count === s.deliveries.total
                  ? "Route master"
                  : fraction(s.deliveries)
              }
            />
          </section>
        </div>
        <div>
          <section>
            <h2>Today</h2>
            {me.user ? (
              <>
                <p>
                  Level {p.level} · {p.xpTotal} XP · {p.currentStreak} day
                  streak
                </p>
                <p>
                  {p.nextLevelXp - p.currentLevelXp} XP to level {p.level + 1}
                </p>
                <Line
                  href="/review"
                  label="Reviews due"
                  value={me.dueReviewsCount}
                />
                <Line
                  href="/quests"
                  label="Quest rewards ready"
                  value={ready}
                />
              </>
            ) : (
              <p>
                <a href="/auth">Sign in</a> for account XP, streaks and
                scheduled reviews. Guest saves stay in this browser.
              </p>
            )}
            <Line href="/quests" label="Journal" value="Quests & honors" />
            <Line
              href="/mistakes"
              label="Mistakes recovered"
              value={data.recovered}
            />
            <Line href="/practice" label="Daily mix" value="Practice" />
          </section>
          <section>
            <h2>Classic battles</h2>
            <p>
              {s.relics} / {s.trials.length} relics earned
            </p>
            <p>
              {region < 0
                ? "All eight relics collected"
                : regions[region].relic + " awaits in " + regions[region].name}
            </p>
            {s.trials.map((r, i) => (
              <Line
                key={i}
                href={"/games/region-" + i}
                label={regions[i].name}
                value={
                  r.every(Boolean)
                    ? regions[i].relic
                    : r.filter(Boolean).length + " / " + r.length
                }
              />
            ))}
          </section>
          <section>
            <h2>Learning journeys</h2>
            {active.map((l) => (
              <Line
                key={l.href}
                href={l.href}
                label={l.name}
                value={fraction(l)}
              />
            ))}
            <Line href="/#journeys" label="Browse all topics" value="" />
          </section>
          {me.recentXp.length > 0 && (
            <section>
              <h2>Recent rewards</h2>
              {me.recentXp.slice(0, 5).map((x) => (
                <div className="ledger-row" key={x.id}>
                  <span>
                    {x.reason.replaceAll("_", " ")} ·{" "}
                    {new Date(x.createdAt).toLocaleDateString()}
                  </span>
                  <b>+{x.delta} XP</b>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
