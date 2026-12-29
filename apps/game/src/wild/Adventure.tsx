"use client";
import { GameTools, useGameMenu } from "@/components/GameFrame";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  Heart,
  Pause,
  Play,
  Check,
  Lock,
  Swords,
  Shield,
  Sparkles,
  Wind,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { HeroRoster } from "../components/HeroRoster";
import { loadRole } from "../lib/heroes";
import { Field, abilities } from "./field";
import { ambushes, groundRules, landscape, squadNames } from "./arenas";
import { draw } from "./render";
import { extra, quests, type Quest } from "./campaigns";
import { keyOf, type Save } from "./checkpoints";
import { useJournal } from "./useJournal";
import { Challenge } from "./Challenge";
import { docs, roles } from "@/lib/world";

function completed(q: Quest, stage: number, save: Save) {
  return q.chapters[stage].tasks.map((t) =>
    save.marks.includes(q.language + "/" + t.id),
  );
}
function firstUnfinished(q: Quest, save: Save) {
  const i = q.chapters.findIndex(
    (_, i) => !completed(q, i, save).every(Boolean),
  );
  return i < 0 ? 0 : i;
}
export function Adventure({
  initial,
  lessons,
}: {
  initial: number;
  lessons: Record<string, string>;
}) {
  const [heroic, setHeroic] = useState(false);
  const [second, setSecond] = useState(false);
  const [stage, setStage] = useState(0),
    [role, setRole] = useState(0),
    [attempt, restart] = useState(0);
  const q = quests[initial];
  const { save, status, persist } = useJournal(q.language, (value) => {
    setStage(firstUnfinished(q, value));
    try {
      const savedRole = loadRole();
      const route = JSON.parse(
        localStorage.getItem(keyOf(value.owner) + ":route:" + q.language) ||
          "null",
      );
      const i = q.chapters.findIndex((c) => c.id === route?.id);
      if (
        i >= 0 &&
        q.chapters
          .slice(0, i)
          .every((_, j) => completed(q, j, value).every(Boolean))
      ) {
        const mainDone = completed(q, i, value).every(Boolean);
        const patrol =
          mainDone &&
          route.second &&
          extra(q, i).some(
            (t) => !value.marks.includes(q.language + "/" + t.id),
          );
        if (!mainDone || patrol) {
          setStage(i);
          setSecond(!!patrol);
          setHeroic(route.heroic === true);
        }
      }
      if (roles[savedRole]) setRole(savedRole);
    } catch {}
  });
  useEffect(() => {
    if (!save) return;
    try {
      localStorage.setItem(
        keyOf(save.owner) + ":route:" + q.language,
        JSON.stringify({ id: q.chapters[stage].id, second, heroic }),
      );
    } catch {}
  }, [save, stage, q, second, heroic]);
  if (!save)
    return (
      <main className="wrap trial">
        <p>{status}</p>
        {status.includes("unavailable") && (
          <button className="gold" onClick={() => location.reload()}>
            Retry
          </button>
        )}
      </main>
    );
  function visit(i: number, bonus = false) {
    setSecond(bonus);
    setStage(i);
    restart((n) => n + 1);
    window.scrollTo({ top: 0 });
  }
  const chapter = q.chapters[stage];
  const first = completed(q, stage, save);
  const patrol = extra(q, stage);
  const bonusDone = patrol.map((t) =>
    save.marks.includes(q.language + "/" + t.id),
  );
  const done = second ? bonusDone : first;
  const seals = save.marks.filter((m) => m.startsWith(q.language + "/")).length;
  const upcoming = abilities.find((a) => a.at > seals);
  const [last] = abilities.filter((a) => a.at <= seals).slice(-1);
  return (
    <main className="wild wrap">
      <GameTools>
        {quests.map((v) => (
          <a
            key={v.language}
            aria-current={v === q ? "page" : undefined}
            href={"/adventure?quest=" + v.language}
          >
            {v.name}
          </a>
        ))}
      </GameTools>
      <div className="wildrow quest-tabs">
        {status.includes("retry") ? (
          <button onClick={() => persist(save)}>{status}</button>
        ) : (
          <small>{status}</small>
        )}
      </div>
      <div className="wildrow crest">
        <div>
          <small>
            {stage >= 9
              ? {
                  javascript: "The midnight market",
                  sql: "The drowned city",
                  python: "The polar railway",
                }[q.language]
              : q.title}
            　 /　 Stage {stage + 1} of {q.chapters.length}
          </small>
          <h1>{chapter.title}</h1>
        </div>
        <div className="wildscore">
          <Swords size={17} />
          {[...first, ...bonusDone].filter(Boolean).length} / 6 seals
        </div>
      </div>
      <details className="loadout">
        <summary>
          {roles[role].name} · {heroic ? "Heroic" : "Standard"} ·{" "}
          {second ? "Patrol" : "Main hunt"}　/　Change loadout
        </summary>
        <p>
          Changes restart the fight. Earned seals stay with you. Three main
          seals unlock a second patrol.
        </p>
        <details className="hero-switch">
          <summary>
            Hero · {roles[role].name}　/　{roles[role].move}　·　Change
          </summary>
          <HeroRoster
            role={role}
            field
            change={(i) => {
              setRole(i);
              visit(stage, second);
            }}
          />
        </details>
        <div className="patrol-bar">
          <button
            aria-pressed={!second}
            onClick={() => visit(stage)}
            disabled={!second}
          >
            Main hunt · {first.filter(Boolean).length}/3
          </button>
          <button
            aria-pressed={second}
            disabled={second || !first.every(Boolean)}
            onClick={() => visit(stage, true)}
          >
            Second patrol · {bonusDone.filter(Boolean).length}/3
          </button>
          <button
            aria-pressed={heroic}
            onClick={() => {
              setHeroic(!heroic);
              visit(stage, second);
            }}
          >
            Heroic · {heroic ? "On" : "Off"}
          </button>
          <a href="/world">Explore Driftline ↗</a>
        </div>
      </details>
      {heroic && (
        <p className="danger-guide">
          Heroic · Two extra enemies, two fewer hearts and faster attacks.
          Solving a seal no longer heals you. Switching difficulty restarts the
          fight and keeps your seals.
        </p>
      )}
      <Scene
        recordKey={
          keyOf(save.owner) +
          ":best:" +
          q.language +
          ":" +
          chapter.id +
          ":" +
          (second ? "patrol" : "hunt") +
          ":" +
          (heroic ? "heroic" : "standard")
        }
        heroic={heroic}
        second={second}
        patrol={() => visit(stage, true)}
        key={q.language + stage + "-" + attempt}
        quest={q}
        stage={stage}
        cleared={done}
        seals={seals}
        role={role}
        boost={q.chapters
          .slice(0, stage)
          .some((s) =>
            s.tasks.some(
              (t) =>
                t.kind === "code" &&
                save.marks.includes(q.language + "/" + t.id),
            ),
          )}
        lessons={lessons}
        replay={done.every(Boolean) && attempt > 0}
        retry={() => visit(stage, second)}
        next={() => visit(stage + 1)}
        earn={(mark) =>
          persist({ ...save, marks: [...new Set([...save.marks, mark])] })
        }
      />
      <details className="ability-list">
        <summary>
          {seals} seals · {last ? last.name + " unlocked" : "Learn abilities"}{" "}
          {upcoming && " · Next at " + upcoming.at + " — " + upcoming.name}
        </summary>
        <p>
          Defeat a monster and solve its challenge to earn a seal. Each victory
          counts once in this quest. Abilities stay with you on retries.
        </p>
        <ul>
          {abilities.map((a) => (
            <li key={a.name}>
              <b>
                {seals >= a.at ? "✓" : a.at} {a.name}
              </b>{" "}
              {a.effect}
            </li>
          ))}
        </ul>
      </details>
      <div className="trailhead" id="route">
        <h2>Quest route</h2>
        <span>
          {roles[role].name} · {roles[role].passive}
        </span>
      </div>
      <div className="route-strip">
        {q.chapters.map((s, i) => {
          const cleared = completed(q, i, save).every(Boolean);
          const locked =
            i > 0 &&
            !q.chapters
              .slice(0, i)
              .every((_, j) => completed(q, j, save).every(Boolean));
          return (
            <button
              key={s.id}
              disabled={locked}
              aria-current={i === stage ? "step" : undefined}
              onClick={() => visit(i)}
            >
              <span>
                {cleared ? (
                  <Check size={15} />
                ) : locked ? (
                  <Lock size={14} />
                ) : (
                  <ChevronRight size={15} />
                )}{" "}
                {i + 1} ·{" "}
                {(i + 1) % 3 === 0
                  ? "Boss"
                  : s.tasks.some((t) => t.kind === "code")
                    ? "Code"
                    : "Hunt"}
              </span>
              <div
                className="arena-tile"
                style={{
                  backgroundImage: "url(/wild/" + q.biome + "-atlas.webp)",
                  backgroundPosition:
                    (i % 3) * 50 + "% " + (Math.floor(i / 3) * 100) / 3 + "%",
                }}
              />
              {s.title}
            </button>
          );
        })}
      </div>
      <p className="wildnote">
        The first three seals unlock both the next stage and an optional patrol
        with tougher guards. Follow the gold arrow. Break a monster’s guard,
        then solve its challenge to earn a seal. Red circles warn of an attack.
        Apples restore health. Adventure seals are separate from{" "}
        <a href="/games">classic battles</a> and XP.
      </p>
    </main>
  );
}
type Props = {
  recordKey: string;
  heroic: boolean;
  seals: number;
  second: boolean;
  patrol: () => void;
  boost: boolean;
  quest: Quest;
  stage: number;
  cleared: boolean[];
  role: number;
  lessons: Record<string, string>;
  replay: boolean;
  retry: () => void;
  next: () => void;
  earn: (mark: string) => void;
};
function Scene({
  recordKey,
  heroic,
  second,
  patrol,
  quest,
  stage,
  cleared,
  role,
  lessons,
  replay,
  retry,
  next,
  earn,
  seals,
  boost,
}: Props) {
  const [f] = useState(() => {
    const field = new Field(
      stage,
      replay ? [false, false, false] : cleared,
      role,
      seals,
      quest.biome,
      second,
      heroic,
    );
    if (second)
      for (const actor of field.actors) {
        if (actor.captain < 0) actor.max += 2;
        actor.hp = actor.max;
      }
    field.power = seals >= 60 ? 12 : seals >= 27 ? 6 : boost ? 3 : 0;
    return field;
  });
  const [fullRun] = useState(() => replay || cleared.every((v) => !v));
  const [best, record] = useState<number | null>(() => {
    try {
      const n = localStorage.getItem(recordKey);
      if (n && /^\d+$/.test(n)) return Number(n);
    } catch {}
    return null;
  });
  const [cooldown, setCooldown] = useState(0);
  const [ward, setWard] = useState(0);
  const [unlock, setUnlock] = useState("");
  useEffect(() => {
    f.seals = seals;
  }, [f, seals]);
  useEffect(() => {
    if (!unlock) return;
    const id = setTimeout(() => setUnlock(""), 4500);
    return () => clearTimeout(id);
  }, [unlock]);
  const menuOpen = useGameMenu();
  const [mode, setMode] = useState(f.mode),
    [hp, setHp] = useState(f.hp),
    [power, setPower] = useState(0),
    [manualPause, pause] = useState(false),
    paused = manualPause || menuOpen,
    [art, setArt] = useState<
      | "loading"
      | "failed"
      | {
          land: HTMLImageElement;
          sprites: HTMLImageElement;
          beasts: HTMLImageElement;
        }
    >("loading");
  useEffect(() => {
    if (mode !== "clear" || !fullRun || (best !== null && best <= f.hitsTaken))
      return;
    try {
      const previous = localStorage.getItem(recordKey);
      const score =
        previous && /^\d+$/.test(previous)
          ? Math.min(Number(previous), f.hitsTaken)
          : f.hitsTaken;
      localStorage.setItem(recordKey, String(score));
      record(score);
    } catch {}
  }, [mode, f, fullRun, best, recordKey]);
  const ready = typeof art === "object";
  const canvas = useRef<HTMLCanvasElement>(null);
  const chapter = quest.chapters[stage];
  const tasks = second ? extra(quest, stage) : chapter.tasks;
  const terrain = landscape(quest.biome, chapter.id);

  // Scene is keyed by chapter and attempt. Keep decoded artwork across pauses
  // and questions, and release it when the player leaves this fight.
  useEffect(() => {
    let active = true;
    const land = new Image();
    const sprites = new Image();
    const beasts = new Image();
    land.src = terrain;
    sprites.src = "/wild/actors.webp";
    beasts.src = "/wild/beasts-atlas.webp";
    Promise.all([land.decode(), sprites.decode(), beasts.decode()])
      .then(() => {
        if (active) setArt({ land, sprites, beasts });
      })
      .catch(() => {
        if (active) setArt("failed");
      });
    return () => {
      active = false;
    };
  }, [terrain]);

  useEffect(() => {
    if (typeof art === "string") return;
    const { land, sprites, beasts } = art;
    let id = 0,
      active = true,
      then = performance.now();
    const controls = [
      "KeyW",
      "KeyA",
      "KeyS",
      "KeyD",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Space",
      "KeyJ",
      "KeyE",
      "KeyQ",
      "ShiftLeft",
      "ShiftRight",
    ];
    function press(e: KeyboardEvent) {
      if (menuOpen || f.mode !== "roam" || e.ctrlKey || e.metaKey || e.altKey)
        return;
      if (e.code === "Escape" && !e.repeat) {
        pause((p) => !p);
        return;
      }
      if (paused || !controls.includes(e.code)) return;
      if (e.code === "Space" && (e.target as HTMLElement)?.tagName === "BUTTON")
        return;
      e.preventDefault();
      f.keys.add(e.code);
      if (!e.repeat) f.queued.add(e.code);
    }
    function release(e: KeyboardEvent) {
      f.keys.delete(e.code);
    }
    function blur() {
      f.resetInput();
      if (f.mode === "roam") pause(true);
    }
    let dirty = true;
    const observer = new ResizeObserver(() => {
      dirty = true;
      if (canvas.current && (paused || f.mode !== "roam"))
        draw(canvas.current, f, land, sprites, beasts);
    });
    observer.observe(canvas.current!);
    function frame(now: number) {
      if (!active || !canvas.current) return;
      if (
        !dirty &&
        !f.started &&
        !f.keys.size &&
        !f.queued.size &&
        !f.stick.x &&
        !f.stick.y
      ) {
        then = now;
        id = requestAnimationFrame(frame);
        return;
      }
      dirty = false;
      if (!paused && f.mode === "roam")
        f.tick(Math.min(0.04, (now - then) / 1000));
      then = now;
      draw(canvas.current, f, land, sprites, beasts);
      setMode(f.mode);
      setHp(f.hp);
      setPower(f.power);
      setCooldown(Math.max(0, Math.ceil(f.skillWait)));
      setWard(Math.max(0, Math.ceil(f.wardWait)));
      if (f.mode === "roam" && !paused) id = requestAnimationFrame(frame);
    }
    if (f.actors.every((a) => a.dead)) f.mode = "clear";
    id = requestAnimationFrame(frame);
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", blur);
    return () => {
      active = false;
      f.resetInput();
      observer.disconnect();
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", blur);
    };
  }, [f, paused, mode, art, menuOpen]);
  function stick(e: PointerEvent<HTMLDivElement>) {
    const pad = e.currentTarget;
    if (e.type === "pointerdown") pad.setPointerCapture(e.pointerId);
    if (!pad.hasPointerCapture(e.pointerId)) return;
    const b = pad.getBoundingClientRect();
    f.stick = {
      x: 2 * ((e.clientX - b.left) / b.width - 0.5),
      y: 2 * ((e.clientY - b.top) / b.height - 0.5),
    };
    const travel = 28 / Math.max(1, Math.hypot(f.stick.x, f.stick.y));
    pad.style.setProperty("--dx", f.stick.x * travel + "px");
    pad.style.setProperty("--dy", f.stick.y * travel + "px");
  }
  function action(key: string) {
    return {
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        f.keys.add(key);
        f.queued.add(key);
      },
      onLostPointerCapture: () => f.keys.delete(key),
    };
  }
  const task = tasks[f.current];
  return (
    <>
      <div className="hunt-line">
        <b>{f.actors.slice(0, 3).filter((m) => m.dead).length}/3 guards</b>
        <span>
          {mode === "clear"
            ? "Route cleared"
            : mode === "fallen"
              ? "Regroup at camp"
              : "Find red dots · Strike, then solve"}
        </span>
        <a href="#route">Stages ↓</a>
      </div>
      <div className="playfield">
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label="Adventure field. Move with arrows, attack with space, dash with shift."
          onPointerDown={(e) => e.currentTarget.focus()}
        />
        <div className="heartbar">
          {Array.from({ length: f.max }, (_, i) => (
            <Heart
              key={i}
              fill={i < hp ? "#ff6766" : "transparent"}
              size={17}
            />
          ))}
          {seals >= 3 && <span>Ward {ward ? ward + "s" : "ready"}</span>}
          {power > 0 && <span>2× · {power}</span>}
        </div>
        {mode === "roam" && !paused && ready && (
          <button
            aria-label={roles[role].move}
            className="cast"
            style={{ color: roles[role].color }}
            disabled={cooldown > 0}
            onClick={(e) => {
              e.currentTarget.blur();
              f.queued.add("KeyQ");
            }}
          >
            <Sparkles size={16} /> {roles[role].move} ·{" "}
            {cooldown ? cooldown + "s" : "Q"}
          </button>
        )}
        {unlock && mode === "roam" && (
          <div role="status" className="earned">
            {unlock}
          </div>
        )}
        {art === "loading" && <div className="centered">Loading field…</div>}
        {art === "failed" && (
          <div className="centered">
            Artwork unavailable.
            <button className="gold" onClick={retry}>
              Retry loading
            </button>
          </div>
        )}
        {mode === "roam" && !paused && ready && (
          <div className="touchdeck">
            <div
              className="stick"
              onPointerDown={stick}
              onPointerMove={stick}
              onLostPointerCapture={(e) => {
                e.currentTarget.style.removeProperty("--dx");
                e.currentTarget.style.removeProperty("--dy");
                f.stick = { x: 0, y: 0 };
              }}
            >
              <span>✥</span>
            </div>
            {seals >= 3 && (
              <button aria-label="Ward" {...action("KeyE")}>
                {ward || <Shield />}
              </button>
            )}
            <button aria-label="Dash" {...action("ShiftLeft")}>
              <Wind />
            </button>
            <button aria-label="Attack" {...action("Space")}>
              <Swords />
            </button>
          </div>
        )}
        {(paused || mode === "fallen" || mode === "clear") && (
          <div className="centered">
            <small>
              {quest.name} · {chapter.title}
            </small>
            <h2>
              {paused
                ? "Paused"
                : mode === "fallen"
                  ? "Back to camp"
                  : stage === quest.chapters.length - 1
                    ? "Quest complete"
                    : "Stage cleared"}
            </h2>
            <p>
              {!fullRun
                ? "Checkpoint run"
                : f.hitsTaken === 0 && mode === "clear"
                  ? "Flawless run"
                  : f.hitsTaken + " hits taken"}
              {best !== null ? " · Best on device " + best : ""}
            </p>
            {paused && (
              <p>
                Yellow is you. Dash through danger with Shift or the wind
                button. Defeat a red guard to open its puzzle.
              </p>
            )}
            {mode === "fallen" && (
              <p>
                Move sideways when a red line appears. Solved guards stay
                cleared.
              </p>
            )}
            {mode === "clear" && (
              <button onClick={retry}>Replay · Aim for zero hits</button>
            )}
            {mode === "clear" && !second && (
              <button onClick={patrol}>Second patrol · 3 more fights →</button>
            )}
            {mode === "clear" && unlock && <p>{unlock}</p>}
            {paused ? (
              <button
                className="gold"
                onClick={() => {
                  pause(false);
                  canvas.current?.focus({ preventScroll: true });
                }}
              >
                Resume
              </button>
            ) : mode === "fallen" ? (
              <button className="gold" onClick={retry}>
                Retry from checkpoint
              </button>
            ) : stage === quest.chapters.length - 1 ? (
              <a
                className="gold"
                href={
                  "/adventure?quest=" +
                  quests[(quests.indexOf(quest) + 1) % 3].language
                }
              >
                Next adventure →
              </a>
            ) : (
              <button className="gold" onClick={next}>
                Next stage <ArrowRight size={16} />
              </button>
            )}
            <a href="/play">All games →</a>
          </div>
        )}
      </div>
      <div className="wildrow helpbar">
        <span>
          <kbd>WASD</kbd> or arrows to move　 <kbd>Space</kbd> Strike　{" "}
          <kbd>Shift</kbd> Dash · <kbd>Q</kbd> {roles[role].move}{" "}
          {seals >= 3 && (
            <>
              {" "}
              · <kbd>E</kbd> Ward
            </>
          )}
        </span>
        <span className="mobilehelp">Drag to move · Hold swords to attack</span>
        <button
          disabled={mode !== "roam"}
          onClick={(e) => {
            e.currentTarget.blur();
            pause((p) => !p);
          }}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      <details className="arena-tactics">
        <summary>
          {f.actors.length} foes · {second ? "Second patrol" : "Main hunt"} ·{" "}
          {Array.from(new Set(f.terrain.map((p) => p.kind))).join(" / ")}　·
          Battle tips
        </summary>
        <p>
          Finish all three guards in one run to set a personal record for fewest
          hits.{" "}
          {best === null
            ? "No record yet."
            : "Best on this device · " + best + " hits."}{" "}
          Each route and difficulty has its own record.
        </p>
        <p>
          Break the three labelled guards and solve their questions. Small
          enemies share their guard’s colour. Defeat one to take 1.5 seconds off
          your skill cooldown, or solve its guard to dismiss the group.
        </p>
        {Array.from(new Set(f.actors.map((m) => m.kind)))
          .filter((k) => k >= 0)
          .map((k) => (
            <p key={k}>
              <b>{squadNames[k]}</b> ·{" "}
              {
                [
                  "Step outside the landing circle before the leap.",
                  "Leave the marked spot before the delayed blast.",
                  "Sidestep the aiming line before the shot.",
                ][k]
              }
            </p>
          ))}
        {Array.from(new Set(f.terrain.map((p) => p.kind))).map((k) => (
          <p key={k}>{groundRules[k]}</p>
        ))}
      </details>
      {stage >= 2 && (
        <p className="danger-guide">
          {stage % 3 === 2 && (
            <b>
              {chapter.foe} ·{" "}
              {ambushes[quest.biome][Math.floor(stage / 3)].tip}{" "}
            </b>
          )}
          Move out of orange circles before they fill.{" "}
          {stage >= 9 &&
            "Three circles form a line. Dodge across it, then watch for the line to turn. "}
          {stage === 11
            ? "At half health the boss alternates its special attack with seven shots."
            : stage % 3 === 2 &&
              "At half health the boss alternates its special attack with five shots."}{" "}
          {seals >= 66
            ? "Ward blocks hits for two seconds."
            : seals >= 3 && "Ward blocks hits for one second."}
        </p>
      )}
      {mode === "puzzle" && task && (
        <div className="encounter">
          <div className="encounter-body" key={task.id}>
            <small>{chapter.foe} · Guard broken</small>
            <Challenge
              task={task}
              language={quest.language}
              lesson={docs + lessons[quest.language + "/" + task.lesson]}
              leave={() => {
                f.resolve(false);
                setMode(f.mode);
              }}
              win={() => {
                const gained = abilities.find((a) => a.at === seals + 1);
                setUnlock(
                  "Guard solved · " +
                    (f.actors.slice(0, 3).filter((m) => m.dead).length + 1) +
                    "/3",
                );
                if (gained && !cleared[f.current])
                  setUnlock(gained.name + " unlocked · " + gained.effect);
                earn(quest.language + "/" + task.id);
                f.resolve(true, task.kind === "code");
                setMode(f.mode);
                canvas.current?.focus({ preventScroll: true });
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
