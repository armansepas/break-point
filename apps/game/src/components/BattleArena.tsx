"use client";
import { displayChoices } from "@/lib/choices";
import { RecallAnswer } from "./RecallAnswer";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Lock,
  Heart,
  FlaskConical,
  Gem,
  Swords,
} from "lucide-react";
import { beginFight, heal, strike } from "@/lib/combat";
import {
  regions,
  roles,
  localSet,
  remember,
  imageFor,
  docs,
} from "@/lib/world";
import type { UserDashboardState } from "@/lib/progress-service";
import type { PublicChallenge } from "@/lib/manifest";
import { LessonDrawer } from "./LessonDrawer";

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

export function BattleArena({
  game,
  region,
  atlas,
}: {
  atlas: string[][][];
  game: PublicGameCartridge;
  region?: number;
}) {
  const [role, setRole] = useState(0),
    [solved, setSolved] = useState<string[]>([]),
    [guest, setGuest] = useState(true);
  const [stage, select] = useState(-1),
    [fight, setFight] = useState(beginFight(0, 0));
  const [grade, setGrade] = useState<BattleGrade | null>(null),
    [answer, reveal] = useState<string | null>(null);
  const [busy, wait] = useState(false),
    [error, report] = useState(""),
    [lesson, open] = useState<string | null>(null);
  const [current, setCurrent] = useState(0),
    [choice, pick] = useState(-1);
  const location = region === undefined ? null : regions[region];
  const enc = game.encounters[stage];
  useEffect(() => {
    setRole(Number(localStorage.getItem("bp:role")) || 0);
    if (region !== undefined) localStorage.setItem("bp:region", String(region));
    fetch("/api/me")
      .then((r) => r.json())
      .then((me: UserDashboardState) => {
        setGuest(me.mode === "guest");
        setSolved(
          me.mode === "guest" ? localSet("solved") : me.solvedChallengeIds,
        );
      })
      .catch(() => report("Progress unavailable. Reload to try again."));
  }, [region]);
  const relics = atlas.filter((paths) =>
    paths.flat().every((id) => solved.includes(id)),
  ).length;
  const cleared = game.encounters.map((e) =>
    e.challenges.every((c) => solved.includes(c.id)),
  );
  function reset() {
    setGrade(null);
    reveal(null);
    pick(-1);
    report("");
  }
  function start(i: number) {
    select(i);
    reset();
    setCurrent(0);
    setFight(beginFight(game.encounters[i].challenges.length, role, relics));
    window.scrollTo(0, 0);
  }
  if (!enc)
    return (
      <main className="wrap trial">
        <a className="textlink" href="/games">
          ← Battles
        </a>
        <div
          className="chapter"
          style={{ backgroundImage: imageFor(region ?? 0) }}
        >
          <div>
            <div className="eyebrow">{game.topic}</div>
            <h1>{game.title}</h1>
            <p>
              {location?.story ||
                "Master all four JavaScript encounters. Missed questions return at the end of the round."}
            </p>
          </div>
        </div>
        {location && (
          <div className="waypoints">
            <svg
              viewBox="0 0 1000 120"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 150 80 Q 320 80 500 34 T 850 80"
                fill="none"
                stroke="currentColor"
                strokeDasharray="3 9"
                strokeWidth="2"
              />
            </svg>
            {game.encounters.map((e, i) => (
              <button
                key={e.id}
                disabled={!cleared.slice(0, i).every(Boolean)}
                onClick={() => start(i)}
                style={{ left: 15 + 35 * i + "%", top: i === 1 ? 34 : 80 }}
              >
                {cleared[i] ? (
                  <Check />
                ) : !cleared.slice(0, i).every(Boolean) ? (
                  <Lock />
                ) : e.boss ? (
                  <Gem />
                ) : (
                  <Swords />
                )}
                <span>{e.title}</span>
              </button>
            ))}
          </div>
        )}
        <div className="route">
          <section>
            {game.encounters.map((e, i) => {
              const locked = !cleared.slice(0, i).every(Boolean);
              return (
                <button
                  key={e.id}
                  className="line"
                  disabled={locked}
                  onClick={() => start(i)}
                >
                  {locked ? <Lock /> : cleared[i] ? <Check /> : <Swords />}
                  <span>
                    <small>
                      {e.boss ? "Guardian" : "Trial " + (i + 1)} ·{" "}
                      {e.subtitle || game.topic}
                    </small>
                    <b>{e.title}</b>
                  </span>
                  {e.challenges.length} questions <ArrowRight size={16} />
                </button>
              );
            })}
            <p aria-live="polite">{error}</p>
          </section>
          <aside>
            <div className="eyebrow">{roles[role].name}</div>
            <p>{roles[role].skill}</p>
            <p>
              {
                [
                  "First relic unlocks an extra potion.",
                  "Extra potion equipped. Next relic adds a heart.",
                  "Extra potion and heart equipped. Next relic blocks a miss.",
                  "One ward, extra potion and heart equipped.",
                  "All four relics recovered. The Starfall Road is open.",
                ][relics]
              }
            </p>
            <a className="textlink" href="/#journeys">
              Change class ↗
            </a>
            {location && (
              <>
                <h3>
                  <Gem size={20} />
                  {location.relic}
                </h3>
                <p>
                  {cleared.every(Boolean)
                    ? "Relic collected. This road is safe again."
                    : "Master all trials to earn this relic."}
                </p>
                {cleared.every(Boolean) && (
                  <a
                    className="textlink"
                    href={"/games/region-" + ((region! + 1) % 4)}
                  >
                    Travel onward →
                  </a>
                )}
              </>
            )}
          </aside>
        </div>
      </main>
    );
  const card = enc.challenges[current];
  const won = !fight.queue.length,
    lost = !fight.hp;
  async function submit(value?: number) {
    if (busy || grade) return;
    wait(true);
    report("");
    const recall = card.sourceType === "interview_recall";
    try {
      const r = await fetch("/api/challenges/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId: card.id,
          action: value === undefined ? "reveal" : "grade",
          ...(recall ? { selfRating: value } : { selectedOptionIndex: value }),
        }),
      });
      if (!r.ok) throw Error();
      const result = await r.json();
      if (value === undefined) {
        reveal(result.answerMarkdown);
        return;
      }
      pick(value);
      setGrade(result);
      setFight(strike(fight, result.isCorrect, role, result.xpAwarded));
      if (result.isCorrect) {
        setSolved((old) => [...old, card.id]);
        if (guest) remember("solved", card.id);
      }
      if (!guest && !result.persisted)
        report("This turn could not be saved to your account.");
      if (!guest) window.dispatchEvent(new Event("bp:refresh"));
    } catch {
      report("The turn failed. Try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <main className="wrap fight">
      <div className="fightbar">
        <button onClick={() => select(-1)} disabled={busy}>
          ← Leave fight
        </button>
        <span>
          {game.title} / {enc.title}
        </span>
      </div>
      <section
        className={"stage " + (grade ? (grade.isCorrect ? "hit" : "hurt") : "")}
        style={{
          backgroundImage: imageFor(
            region ?? stage,
            enc.boss || region === undefined,
          ),
        }}
      >
        <div>
          <div className="eyebrow">
            {enc.boss ? "Guardian" : "Trial " + (stage + 1)}
          </div>
          <h2>{enc.monster.name}</h2>
          <progress value={fight.queue.length} max={enc.challenges.length} />
          <small>{fight.queue.length} HP</small>
        </div>
      </section>
      <div className="fightbar">
        <div className="hearts" aria-label={fight.hp + " hearts"}>
          {Array.from({ length: fight.max }, (_, i) => (
            <Heart
              key={i}
              size={17}
              fill={i < fight.hp ? "currentColor" : "none"}
            />
          ))}
        </div>
        <span>
          {roles[role].name} · {fight.xp} XP · {fight.chain} streak
          {fight.wards ? " · Ward ready" : ""}
        </span>
        <button
          onClick={() => setFight(heal(fight))}
          disabled={
            busy || won || lost || !fight.heals || fight.hp === fight.max
          }
        >
          <FlaskConical size={16} /> Heal ×{fight.heals}
        </button>
      </div>
      <section className="question">
        <div className="eyebrow">
          Turn {fight.turn - (grade ? 1 : 0)} · {card.difficulty}
        </div>
        {card.lessonTitle && <p className="mt-4 text-sm font-medium">{card.lessonTitle}</p>}
        {card.setup && <p className="my-3 text-sm leading-relaxed">{card.setup}</p>}
        <h3>{card.prompt}</h3>
        {card.code && <pre>{card.code}</pre>}
        {card.hint && !grade && (
          <details key={card.id} className="my-4">
            <summary>Hint</summary>
            <p>{card.hint}</p>
          </details>
        )}
        {card.options?.length ? (
          <div className="answers">
            {displayChoices(card.id, card.options).map(({ label: o, index: i }, position) => (
              <button
                key={i}
                disabled={busy || !!grade}
                className={
                  grade?.correctOptionIndex === i
                    ? "right"
                    : choice === i
                      ? "wrong"
                      : ""
                }
                onClick={() => submit(i)}
              >
                <kbd>{String.fromCharCode(65 + position)}</kbd>
                {o}
              </button>
            ))}
          </div>
        ) : answer === null ? (
          <button disabled={busy} onClick={() => submit()} className="gold">
            Reveal answer
          </button>
        ) : (
          <>
            <div className="answer"><RecallAnswer answer={answer} card={card} /></div>
            {!grade && (
              <div className="answers">
                {["Again", "Hard", "Good", "Easy"].map((l, i) => (
                  <button key={l} disabled={busy} onClick={() => submit(i + 1)}>
                    {l} · {i < 2 ? "lose a heart" : "strike"}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {grade && (
          <div className="verdict" aria-live="polite">
            <h3>
              {won
                ? "Victory"
                : lost
                  ? "Defeated"
                  : grade.isCorrect
                    ? "Direct hit"
                    : "Missed · try again later this round"}
            </h3>
            <p>{grade.explanation}</p>
            <button
              className="gold"
              onClick={() => {
                if (lost) start(stage);
                else if (won) select(-1);
                else {
                  reset();
                  setCurrent(fight.queue[0]);
                }
                window.scrollTo(0, 0);
              }}
            >
              {lost ? "Retry trial" : won ? "Return to map" : "Next turn"} →
            </button>
          </div>
        )}
        <p role="status">{error}</p>
        {card.lessonId ? (
          <button className="textlink" onClick={() => open(card.lessonId)}>
            Read the lesson ↗
          </button>
        ) : (
          card.docsUrl && (
            <a className="textlink" href={docs + card.docsUrl}>
              Open library ↗
            </a>
          )
        )}
      </section>
      <LessonDrawer lessonId={lesson} onClose={() => open(null)} />
    </main>
  );
}
