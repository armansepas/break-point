"use client";
import { GameTools, useGameMenu } from "@/components/GameFrame";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  Swords,
  Map,
  BookOpen,
  Users,
  Navigation,
  ChevronRight,
  X,
  TrainFront,
} from "lucide-react";
import { useJournal } from "../wild/useJournal";
import { docs } from "../lib/world";
import { atlas, crew } from "./atlas";
import {
  cache,
  shrine,
  patrolSites,
  distance,
  destination,
  parcelId,
  files,
  landing,
  nearest,
  rails,
  clamp,
  type Island,
  type Point,
} from "./navigation";
import { profileKey, readProfile } from "./profile";
import { check, compile, fly, loadCore, samples, type Core } from "./drone";
import { hunts, parts, seal } from "./hunts";
import { scrolls } from "./guide";
import { HuntPanel } from "./HuntPanel";
import type { State } from "./scene";

type Panel =
  | "hunts"
  | "field"
  | "crew"
  | "map"
  | "station"
  | "pause"
  | "code"
  | "lost"
  | "ending";
const coats = ["db5038", "317486", "794998", "d49624", "337154"];
const sealed = (a: Island, marks: string[]) =>
  a.jobs.every((j) => marks.includes(j.mark));
export function Drift({ links }: { links: string[] }) {
  const [error, fail] = useState(""),
    [state, start] = useState<State>(),
    [core, setCore] = useState<Core>();
  const { save, status, persist } = useJournal("drift", (value) => {
    try {
      const profile = readProfile(
        localStorage.getItem(profileKey(value.owner)),
      );
      start({
        profile,
        paused: new URLSearchParams(location.search).get("track") === "bosses",
        keys: new Set(),
        yaw: 0,
        pitch: 0.54,
        goal: destination(profile.manifest) ?? nearest(profile),
        earned: value.marks,
        threat: null,
      });
    } catch {
      fail(
        "Cannot read your courier on this device. The save has been left untouched.",
      );
    }
  });
  const canvas = useRef<HTMLCanvasElement>(null);
  const [, refresh] = useState(0);
  useEffect(() => {
    if (!state || !canvas.current) return;
    let active = true,
      dispose: (() => void) | undefined;
    async function get(path: string) {
      const r = await fetch("/drift/" + path);
      if (!r.ok) throw Error("Missing " + path);
      return r;
    }
    Promise.all([
      import("./scene"),
      get("foundry.json").then((r) => r.json()),
      get("moth.wasm")
        .then((r) => r.arrayBuffer())
        .then(loadCore),
    ])
      .then(([{ explore }, assets, vm]) => {
        if (!active) return;
        dispose = explore(canvas.current!, state, assets, () =>
          refresh((n) => n + 1),
        );
        setCore(vm);
      })
      .catch(() => {
        if (active)
          fail(
            "The world could not start. Check WebGL 2 and reload the game assets.",
          );
      });
    return () => {
      active = false;
      dispose?.();
    };
  }, [state]);
  return (
    <main className="drift">
      <canvas ref={canvas} aria-label="Driftline 3D world" />
      {error || !state || !core || !save ? (
        <div className="dl-load">
          <h1>Driftline</h1>
          {error || (!save ? status : "Charting the archipelago…")}
          <p>
            <a href="/">Return home</a> ·{" "}
            <button onClick={() => location.reload()}>Reload</button>
          </p>
        </div>
      ) : (
        <Game
          state={state}
          links={links}
          core={core}
          storage={profileKey(save.owner)}
          status={status}
          earn={(mark) => {
            const marks = [...new Set([...save.marks, mark])];
            state.earned = marks;
            persist({ ...save, marks });
          }}
        />
      )}
    </main>
  );
}
function Game({
  state: s,
  earn,
  core,
  storage,
  status,
  links,
}: {
  state: State;
  earn: (mark: string) => void;
  core: Core;
  storage: string;
  status: string;
  links: string[];
}) {
  const menuOpen = useGameMenu();
  useEffect(() => {
    if (!menuOpen) return;
    s.keys.clear();
    const before = s.paused;
    s.paused = true;
    return () => {
      s.paused = before;
    };
  }, [menuOpen, s]);
  const p = s.profile,
    a = nearest(p),
    earned = s.earned,
    team = crew(p.votes);
  const [panel, setPanel] = useState<Panel>(() =>
      new URLSearchParams(location.search).get("track") === "bosses"
        ? "hunts"
        : "field",
    ),
    [selected, select] = useState(a),
    [line, write] = useState(""),
    [message, tell] = useState(""),
    [warning, warn] = useState(""),
    [calm, relax] = useState(false);
  const [misses, miss] = useState(0),
    [seconds, tick] = useState(0);
  const [stopped, stop] = useState(false);
  const job = a.jobs.find((j) => !earned.includes(j.mark)),
    clears = atlas.filter((i) => sealed(i, earned)).length;
  const tutorial = a === atlas[0] && job === a.jobs[0];
  const untimed = tutorial || calm;
  const caches = earned.filter(
    (k) => k.startsWith("drift/") && k.endsWith("/cache"),
  ).length;
  const nearCache =
    distance(p, cache(a)) < 7 && !earned.includes("drift/" + a.id + "/cache");
  const cargo = destination(p.manifest);
  const file = files.find((f) => distance(f, p) < 6),
    atTower = distance(p, a) < 13;
  const goal = s.goal,
    bearing = Math.atan2(goal.x - p.x, p.z - goal.z) - s.yaw;
  const localHunt = hunts.find((h) => h.island === a.id)!;
  const selectedSlot = hunts.findIndex((h) => h.island === selected.id),
    mapped = hunts[selectedSlot];
  const [huntStart, setHuntStart] = useState<{
    island: string;
    scout?: number;
  }>({ island: a.id });
  const patrol = patrolSites(a).findIndex(
    (pt, i) =>
      distance(p, pt) < 5 && !earned.includes(seal(localHunt, parts[i])),
  );
  const atGuardian =
    distance(p, shrine(a)) < 4 && !earned.includes(seal(localHunt, "relic"));
  const ready = !s.ride && (nearCache || file || atTower || patrol >= 0);
  const destinationIsland = nearest(goal);
  const trackingScout = patrolSites(destinationIsland).findIndex(
    (pt) => distance(pt, goal) < 0.1,
  );
  const trackingStation = distance(goal, destinationIsland) < 0.1;
  const trackingAmber = distance(goal, cache(destinationIsland)) < 0.1;
  const followGoal =
    trackingScout >= 0 ||
    trackingAmber ||
    (trackingStation && a !== destinationIsland);
  const guidance =
    patrol >= 0
      ? "Challenge the scout to earn a weapon part and a spark for your next fight."
      : atGuardian
        ? "Open the hunt here to read the scroll and prepare for battle."
        : trackingScout >= 0
          ? "Follow the compass to scout " +
            (trackingScout + 1) +
            " at " +
            destinationIsland.name +
            "."
          : trackingAmber
            ? "Follow the compass to the amber at " +
              destinationIsland.name +
              "."
            : trackingStation && !atTower
              ? "Travel to " +
                destinationIsland.name +
                ". Tap the compass to face it. Walk into the sea to sail."
              : trackingStation && a !== destinationIsland
                ? "Follow the compass to " + destinationIsland.name + "."
                : "";

  const drag = useRef<Point | null>(null);
  function store() {
    try {
      const old = readProfile(localStorage.getItem(storage));
      localStorage.setItem(
        storage,
        JSON.stringify({
          ...p,
          ...(s.ride ? landing(s.ride.a) : {}),
          delivered: [...new Set([...p.delivered, ...old.delivered])],
          votes: { ...p.votes, ...old.votes },
        }),
      );
    } catch {
      warn("Device save unavailable. Keep this tab open.");
    }
  }
  useEffect(() => {
    const save = () => store();
    const timer = setInterval(save, 3000);
    window.addEventListener("pagehide", save);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [s, storage]);
  function open(next: Panel, region = a.id, scout?: number) {
    if (next === "hunts") setHuntStart({ island: region, scout });
    s.keys.clear();
    s.paused = next !== "field" && next !== "code";
    s.threat = null;
    stop(false);
    tell("");
    setPanel(next);
  }
  function interact() {
    if (s.ride) return;
    if (patrol >= 0 || atGuardian) {
      s.goal = a;
      open("hunts", a.id, patrol >= 0 ? patrol : undefined);
      return;
    }
    if (nearCache) {
      earn("drift/" + a.id + "/cache");
      s.goal = a;
      tell("Amber recovered · +3 seconds in every siege");
      return;
    }
    if (file && cargo === file && p.manifest) {
      p.delivered = [...new Set([...p.delivered, parcelId(p.manifest)])];
      delete p.manifest;
      store();
      s.goal = a;
      tell("Delivered · " + p.delivered.length + " routes logged");
      return;
    }
    if (file) {
      inspect(file.file);
      select(a);
      open("map");
      return;
    }
    if (atTower) open("station");
    else if (followGoal) s.yaw += bearing;
    else {
      s.goal = a;
      s.yaw = Math.atan2(a.x - p.x, p.z - a.z);
      tell("Facing " + a.name + " • Follow the beam");
    }
  }
  const latest = useRef({ panel, open, interact, a, untimed });
  latest.current = { panel, open, interact, a, untimed };
  useEffect(() => {
    function down(e: KeyboardEvent) {
      const ctx = latest.current,
        key = e.key.toLowerCase();
      if (e.key === "Escape" && !e.repeat) {
        ctx.open(ctx.panel === "field" ? "pause" : "field");
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (ctx.panel !== "field") return;
      if (key.startsWith("arrow")) e.preventDefault();
      s.keys.add(key);
      if (e.repeat) return;
      if (key === "e") ctx.interact();
      if (key === "m") {
        select(ctx.a);
        ctx.open("map");
      }
      if (key === "b") ctx.open("hunts");
      if (key === "c") ctx.open("crew");
    }
    const up = (e: KeyboardEvent) => s.keys.delete(e.key.toLowerCase());
    function blur() {
      s.keys.clear();
      if (latest.current.panel === "field") latest.current.open("pause");
      else if (latest.current.panel === "code" && !latest.current.untimed) {
        s.paused = true;
        stop(true);
      }
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [s]);
  useEffect(() => {
    if (menuOpen || panel !== "code" || untimed || stopped) return;
    const timer = setInterval(() => tick((v) => v + 1), 1000);
    return () => clearInterval(timer);
  }, [panel, untimed, stopped, menuOpen]);
  const pressure = core.pressure(
    seconds,
    misses,
    Number(team.iona) + Number(team.rook),
    caches,
  );
  useEffect(() => {
    if (panel !== "code") return;
    s.paused = untimed || stopped;
    s.threat = untimed ? null : pressure;
    if (!untimed && !pressure) open("lost");
  }, [panel, pressure, untimed, stopped]);
  function begin(reset: boolean) {
    if (reset) write(a === atlas[0] && job === a.jobs[0] ? "sub 2\n" : "");
    tick(0);
    miss(0);
    open("code");
  }
  function run() {
    if (!job) return;
    try {
      check(core, line, job.program);
    } catch (e) {
      tell((e as Error).message);
      miss((n) => n + 1);
      return;
    }
    earn(job.mark);
    open("station");
    tell(job.title + " online · All 441 signals passed.");
  }
  function travel(to: Island) {
    s.ride = { a, b: to, t: 0 };
    s.yaw = Math.atan2(to.x - a.x, a.z - to.z);
    s.goal = cargo ?? to;
    open("field");
  }
  const targetFiles = files.filter((f) => f.region === selected.id);
  const [focus, inspect] = useState("");
  const current =
    targetFiles.find((f) => f.file === focus) ??
    (file?.region === selected.id ? file : targetFiles[0]);
  const votes = Object.keys(p.votes).length;
  return (
    <>
      <div
        className="dl-look"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, z: e.clientY };
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          if (!drag.current) return;
          s.yaw -= (e.clientX - drag.current.x) * 0.006;
          s.pitch = clamp(
            s.pitch + (e.clientY - drag.current.z) * 0.004,
            0.18,
            1.65,
          );
          drag.current = { x: e.clientX, z: e.clientY };
        }}
      />
      {panel === "field" ? (
        <>
          <GameTools>
            <button
              aria-label="Map"
              onClick={() => {
                select(a);
                open("map");
              }}
            >
              <Map />
              <span>Map</span>
            </button>
            <button aria-label="Boss hunts" onClick={() => open("hunts")}>
              <Swords />
              <span>Hunts</span>
            </button>
            <button aria-label="Crew" onClick={() => open("crew")}>
              <Users />
              <span>Crew</span>
            </button>
            <button aria-label="Field guide" onClick={() => open("pause")}>
              <BookOpen />
              <span>Guide</span>
            </button>
          </GameTools>
          <div className="dl-task">
            <h1>{s.ride?.b.name ?? a.name}</h1>
            <p>
              {s.ride
                ? "On the train. You’ll disembark automatically."
                : nearCache
                  ? "Take the amber to gain three extra seconds for each repair."
                  : file
                    ? cargo === file
                      ? "Deliver the parcel here."
                      : file.file
                    : guidance ||
                      message ||
                      (cargo
                        ? "Deliver to " + cargo.file
                        : !atTower
                          ? "Follow the compass to your waypoint. Walk into the sea to sail."
                          : job
                            ? "Open the station and program Moth, your drone, to repair " +
                              job.title +
                              "."
                            : !p.votes[a.id]
                              ? "Open the station to choose who gets power."
                              : "Station online. Open the map to choose your next island.")}
            </p>
          </div>
          <button
            className="dl-bearing"
            aria-label="Face waypoint"
            onClick={() => (s.yaw += bearing)}
          >
            <Navigation
              size={21}
              style={{
                transform: "rotate(" + (bearing - Math.PI / 4) + "rad)",
              }}
            />
            {Math.round(distance(p, goal))} m
          </button>
          <div className="dl-walk">
            {[
              ["w", "↑"],
              ["a", "←"],
              ["s", "↓"],
              ["d", "→"],
            ].map(([k, label]) => (
              <button
                key={k}
                aria-label={"Move " + k}
                onPointerDown={(e: PointerEvent) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  s.keys.add(k);
                }}
                onLostPointerCapture={() => s.keys.delete(k)}
              >
                {label}
              </button>
            ))}
          </div>
          {!s.ride && (
            <button
              className={"dl-action " + (ready ? "sun" : "")}
              onClick={() => {
                if (file) inspect(file.file);
                interact();
              }}
            >
              <kbd>E</kbd>
              {patrol >= 0
                ? "Face scout"
                : atGuardian
                  ? "Hunt " + localHunt.name.split(",")[0]
                  : nearCache
                    ? "Take amber"
                    : file
                      ? cargo === file
                        ? "Deliver"
                        : "Inspect file"
                      : atTower
                        ? "Open station"
                        : followGoal
                          ? "Face waypoint"
                          : "Find station"}
              <ChevronRight size={16} />
            </button>
          )}
          <footer>
            WASD to move　 Shift to sprint　 Drag to look　 Esc for help
          </footer>
        </>
      ) : panel === "hunts" ? (
        <HuntPanel
          state={s}
          initialIsland={huntStart.island}
          initialScout={huntStart.scout}
          core={core}
          lessons={links.slice(3)}
          close={() => open("field")}
          earn={earn}
          store={store}
          track={(target) => {
            s.goal = target;
            s.yaw = Math.atan2(target.x - p.x, p.z - target.z);
            open("field");
            tell("Open Hunts at the station to continue.");
          }}
        />
      ) : (
        <div className={"dl-overlay " + (panel === "code" ? "terminal" : "")}>
          <section
            className="dl-card"
            role="dialog"
            aria-label={panel}
            key={panel}
          >
            <div className="dl-bar">
              <small>
                {
                  {
                    pause: "Field guide",
                    station: "Station",
                    map: "Map",
                    crew: "Crew",
                    code: "Drone editor",
                    lost: "Repair failed",
                    ending: "Driftline",
                  }[panel]
                }
              </small>
              <button aria-label="Close" onClick={() => open("field")}>
                <X />
              </button>
            </div>
            {panel === "station" && (
              <>
                <h2>{a.name}</h2>
                {message && (
                  <p className="dl-good" role="status">
                    {message}
                  </p>
                )}
                {job ? (
                  <>
                    <p>
                      Repair all three circuits to restore power here. Then
                      choose who gets it.
                    </p>
                    <h3>
                      Circuit {a.jobs.indexOf(job) + 1} of 3 · {job.title}
                    </h3>
                    <p>{job.goal}</p>
                    <button className="sun" onClick={() => begin(true)}>
                      Program Moth <ChevronRight />
                    </button>
                  </>
                ) : p.votes[a.id] ? (
                  <p>{p.votes[a.id] === "iona" ? a.medic : a.runner} ✓</p>
                ) : (
                  <>
                    <h3>Who gets the power?</h3>
                    <p>
                      Your choice is permanent on this device. Nine favors for
                      one crew member drive the other away.
                    </p>
                    {(["iona", "rook"] as const).map((side) => (
                      <button
                        key={side}
                        disabled={!team[side]}
                        onClick={() => {
                          p.votes[a.id] = side;
                          store();
                          open(votes === 15 ? "ending" : "crew");
                        }}
                      >
                        {side === "iona"
                          ? "Iona · " + a.medic
                          : "Rook · " + a.runner}
                      </button>
                    ))}
                  </>
                )}
                <details>
                  <summary>Station story and circuits</summary>
                  <p>{a.story}</p>
                  {a.jobs.map((j) => (
                    <div className="dl-line" key={j.mark}>
                      {earned.includes(j.mark)
                        ? "✓ "
                        : j === job
                          ? "Next · "
                          : ""}
                      {j.title}
                    </div>
                  ))}
                </details>
                <button onClick={() => open("hunts")}>
                  <Swords /> Hunt {localHunt.name.split(",")[0]}
                  {earned.includes(seal(localHunt, "relic")) ? " ✓" : ""}
                </button>
                <h3>Freight lines</h3>
                {earned.includes(a.jobs[0].mark) ? (
                  <>
                    {atlas
                      .filter((b) =>
                        rails.some(
                          (r) =>
                            (r.a === a && r.b === b) ||
                            (r.a === b && r.b === a),
                        ),
                      )
                      .map((b) => (
                        <button key={b.id} onClick={() => travel(b)}>
                          <TrainFront size={17} />
                          {b.name}
                        </button>
                      ))}
                  </>
                ) : (
                  <p>
                    Run the first program to start the trains. You can sail
                    anytime by walking out to sea.
                  </p>
                )}
                <button
                  onClick={() => {
                    select(a);
                    open("map");
                  }}
                >
                  Open route map
                </button>
              </>
            )}
            {panel === "code" && job && (
              <>
                <h2>{job.title}</h2>
                <p>{job.goal}</p>
                {tutorial ? (
                  <p>
                    The first line, <code>sub 2</code>, reserves two units. When
                    X is 1, that gives −1. Type <code>max 0</code> on the second
                    line to avoid pumping a negative amount. Then choose Deploy.
                    Take your time.
                  </p>
                ) : (
                  <>
                    <div className="dl-meter">
                      {untimed
                        ? "Practice without a timer"
                        : "Hunters arrive in " + pressure + " s"}
                      {!untimed && (
                        <button
                          onClick={() => {
                            s.paused = !stopped;
                            stop(!stopped);
                          }}
                        >
                          {stopped ? "Resume" : "Pause"}
                        </button>
                      )}
                    </div>
                    <p>
                      Start with X. Write one command per line to match every
                      example. For instance, <code>add 1</code> turns 4 into 5.
                      X and Y always refer to the original readings.
                    </p>
                  </>
                )}
                <small>Examples · X, Y → expected result</small>
                <div className="dl-cases">
                  {samples.map(([x, y]) => (
                    <code key={x}>
                      {x}, {y} → {fly(core, compile(job.program), x, y)}
                    </code>
                  ))}
                </div>
                <textarea
                  aria-label="Drone program"
                  value={line}
                  maxLength={256}
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder="one command per line"
                  onChange={(e) => write(e.target.value)}
                />
                {message && <p role="alert">{message}</p>}
                <button className="sun" disabled={stopped} onClick={run}>
                  Deploy
                </button>
                <button
                  onClick={() => {
                    write(tutorial ? "sub 2\n" : "");
                    tell("");
                  }}
                >
                  Reset
                </button>
                <button onClick={() => open("station")}>Retreat</button>
                <details>
                  <summary>Command reference</summary>
                  <p>
                    Use a number, X or Y after each command. Inputs range from 0
                    to 20.
                  </p>
                  <code>
                    add + · sub − · mul × · div ÷ (truncate) · mod remainder ·
                    min smaller · max larger · ge ≥ · eq =
                  </code>
                  <p>
                    Comparisons return 1 for true and 0 for false.{" "}
                    <code>max 0</code> keeps a negative result at zero.
                  </p>
                </details>
                <details>
                  <summary>Walk through a solution</summary>
                  <pre>{job.program}</pre>
                  {compile(job.program).map((_, i) => (
                    <p key={i}>
                      With X = 5 and Y = 4, line {i + 1} gives{" "}
                      {fly(core, compile(job.program).slice(0, i + 1), 5, 4)}.
                    </p>
                  ))}
                </details>
                <a href={docs + links[0]} target="_blank" rel="noreferrer">
                  How programs run ↗
                </a>
                　
                <a href={docs + links[1]} target="_blank" rel="noreferrer">
                  Testing inputs ↗
                </a>
              </>
            )}
            {panel === "lost" && (
              <>
                <h2>Signal lost</h2>
                <p>
                  The hunters reached Moth. Your code is still here. Every
                  missed deployment costs six seconds.
                </p>
                <button className="sun" onClick={() => begin(false)}>
                  Retry
                </button>
                <button
                  onClick={() => {
                    relax(true);
                    begin(false);
                  }}
                >
                  Practice without timer
                </button>
              </>
            )}
            {panel === "crew" && (
              <>
                <h2>The night shift</h2>
                <label>
                  Courier name{" "}
                  <input
                    maxLength={18}
                    value={p.name}
                    onChange={(e) => {
                      p.name = e.target.value;
                      store();
                    }}
                  />
                </label>
                <div>
                  {coats.map((c) => (
                    <button
                      key={c}
                      aria-label={"Coat " + c}
                      style={{ background: "#" + c }}
                      onClick={() => {
                        p.coat = c;
                        store();
                      }}
                    >
                      {p.coat === c ? "✓" : "　"}
                    </button>
                  ))}
                </div>
                <h3>Iona · {team.iona ? "Field medic" : "Departed"}</h3>
                <p>
                  {!team.iona
                    ? "“I won’t ration breath by the price of a ticket.”"
                    : votes
                      ? "“That parcel has a pulse. I used to hear it through the ward floor.”"
                      : "“They struck me off for opening a quarantine gate. I’d open it again.”"}
                </p>
                <h3>Rook · {team.rook ? "Smuggler" : "Departed"}</h3>
                <p>
                  {!team.rook
                    ? "“You kept the clocks running. You forgot who owns them.”"
                    : votes
                      ? "“I saw my sister on the other side of a minute. We can get her back.”"
                      : "“They call it smuggling when you carry people without a stamp.”"}
                </p>
                <p>
                  Each companion buys 10 seconds in a siege. Nine decisions
                  against them and they leave.
                </p>
                {atlas
                  .filter((i) => p.votes[i.id])
                  .map((i) => (
                    <div key={i.id} className="dl-line">
                      {i.name} · {p.votes[i.id] === "iona" ? i.medic : i.runner}
                    </div>
                  ))}
                {votes === 16 && (
                  <button onClick={() => open("ending")}>
                    Read the ending
                  </button>
                )}
              </>
            )}
            {panel === "ending" && (
              <>
                <h2>
                  {team.iona && team.rook
                    ? "A shared minute"
                    : team.iona
                      ? "The long watch"
                      : "The open tide"}
                </h2>
                <p>
                  {team.iona && team.rook
                    ? "Iona holds the parcel steady while Rook cuts the seal. For one minute every window shows the same dawn. His sister steps through. The ward clock starts again."
                    : team.iona
                      ? "The ward lights steady. Across the harbor a purple sail slips over the horizon. In every sickroom, patients wake a minute older."
                      : "The gates unlock at once. A thousand undocumented boats put out to sea. From the quay, Iona winds the last hospital clock by hand."}
                </p>
                <p>
                  Delivery signed by {p.name}. The archipelago remains open.
                </p>
              </>
            )}
            {panel === "pause" && (
              <>
                <h2>Restore power across 16 islands</h2>
                <p>
                  {clears} stations repaired · {votes} power decisions ·{" "}
                  {caches} amber collected
                </p>
                <h3>Repair a station</h3>
                <p>
                  Follow the compass to the tower. Open the station and choose
                  Program Moth. Your first repair starts the trains. Finish all
                  three to direct power to Iona or Rook.
                </p>
                <h3>Hunt a boss</h3>
                <p>
                  Every island has a guardian and three scouts. Open Hunts to
                  read the local scroll. Build a weapon if you like, then
                  challenge scouts in the field or at the station. Open the map
                  and choose an island to see its lesson and relic.
                </p>
                <h3>Explore the codebase</h3>
                <p>
                  Each island is part of the app. Use the map to track a station
                  or deliver files along their import routes. Walk into the sea
                  to launch your skiff.
                </p>
                <details>
                  <summary>Controls</summary>
                  <p>
                    Move with WASD or the arrows. Drag to look and tap the
                    compass to face your waypoint. Press E to interact, M for
                    the map, B for hunts and C for crew. On touch, hold a
                    direction and drag the scenery.
                  </p>
                </details>
                <button className="sun" onClick={() => open("field")}>
                  Resume
                </button>
                <button onClick={() => relax(!calm)}>
                  {calm ? "Enable hunters" : "Disable hunters"}
                </button>
                <button
                  onClick={() => {
                    Object.assign(p, landing(a));
                    s.ride = undefined;
                    s.yaw = 0;
                    s.goal = a;
                    open("field");
                  }}
                >
                  Return to local station
                </button>
                <p>
                  {status}. Courier, location and crew choices stay on this
                  device.
                </p>
                <a href="/progress">Progress</a>　
                <a href="/world?track=map">Exercise archive</a>　
                <a href="/">Leave world</a>
              </>
            )}
            {panel === "map" && (
              <>
                <h2>Source atlas</h2>
                <p>
                  {files.length} files · {rails.length} inter-region import
                  routes. Select an island and track its station. Tap the
                  compass to face it, then move forward.
                </p>
                <div className="dl-chart">
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                    {rails.map(({ a: u, b }) => (
                      <line
                        key={u.id + b.id}
                        x1={50 + u.x / 16}
                        y1={40 + u.z / 16}
                        x2={50 + b.x / 16}
                        y2={40 + b.z / 16}
                        stroke={
                          u === selected || b === selected
                            ? "#ecbd76"
                            : "#686865"
                        }
                        strokeWidth=".45"
                      />
                    ))}
                  </svg>
                  {atlas.map((i) => (
                    <button
                      key={i.id}
                      aria-pressed={i === selected}
                      style={{
                        left: 50 + i.x / 16 + "%",
                        top: 40 + i.z / 16 + "%",
                      }}
                      onClick={() => {
                        select(i);
                        inspect("");
                      }}
                    >
                      {i === a ? "◆ " : sealed(i, earned) ? "✓ " : ""}
                      {i.id}
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Choose an island"
                  value={selected.id}
                  onChange={(e) => {
                    select(atlas.find((i) => i.id === e.target.value)!);
                    inspect("");
                  }}
                >
                  {atlas.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                      {i === a ? " (here)" : ""}
                    </option>
                  ))}
                </select>
                <h3>{mapped.name}</h3>
                <p>
                  {scrolls[selectedSlot].title} · {mapped.weapon} scroll
                </p>
                <small>
                  {
                    parts.filter((part) => earned.includes(seal(mapped, part)))
                      .length
                  }{" "}
                  of 3 scouts defeated · {mapped.relic}{" "}
                  {earned.includes(seal(mapped, "relic"))
                    ? "recovered"
                    : "unclaimed"}
                </small>
                <div className="dl-actions">
                  <button onClick={() => open("hunts", selected.id)}>
                    <Swords />
                    View hunt
                  </button>
                  <button
                    className="sun"
                    onClick={() => {
                      s.goal = selected;
                      s.yaw = Math.atan2(selected.x - p.x, p.z - selected.z);
                      open("field");
                    }}
                  >
                    Track station
                  </button>
                  {!earned.includes("drift/" + selected.id + "/cache") && (
                    <button
                      onClick={() => {
                        s.goal = cache(selected);
                        s.yaw = Math.atan2(s.goal.x - p.x, p.z - s.goal.z);
                        open("field");
                      }}
                    >
                      Track amber
                    </button>
                  )}
                </div>
                <details>
                  <summary>About {selected.name}</summary>
                  <p>{selected.story}</p>
                </details>
                {current && (
                  <>
                    <h3>File towers · {p.delivered.length} routes delivered</h3>
                    <p>
                      Take a parcel from a file tower to a file it imports. Walk
                      up to the tower to load it. Each new route adds 5% travel
                      speed, up to 50%.
                    </p>
                    {cargo && (
                      <button
                        onClick={() => {
                          s.goal = cargo;
                          s.yaw = Math.atan2(cargo.x - p.x, p.z - cargo.z);
                          open("field");
                        }}
                      >
                        Resume delivery · {cargo.file}
                      </button>
                    )}
                    <select
                      aria-label="File"
                      value={current.file}
                      onChange={(e) => inspect(e.target.value)}
                    >
                      {targetFiles.map((f) => (
                        <option key={f.file}>{f.file}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        s.goal = current;
                        s.yaw = Math.atan2(current.x - p.x, p.z - current.z);
                        open("field");
                      }}
                    >
                      Track file
                    </button>
                    <p>
                      {current.imports.length} resolved local imports. Follow a
                      path to jump to its entry.
                    </p>
                    {current.imports.map((path) => (
                      <div key={path}>
                        <button
                          onClick={() => {
                            select(
                              atlas.find(
                                (i) =>
                                  i.id ===
                                  files.find((f) => f.file === path)!.region,
                              )!,
                            );
                            inspect(path);
                          }}
                        >
                          {path}
                        </button>
                        {current === file && (
                          <button
                            className="sun"
                            onClick={() => {
                              p.manifest = { from: current.file, to: path };
                              const target = destination(p.manifest)!;
                              s.goal = target;
                              s.yaw = Math.atan2(
                                target.x - p.x,
                                p.z - target.z,
                              );
                              store();
                              open("field");
                            }}
                          >
                            {p.delivered.includes(
                              parcelId({ from: current.file, to: path }),
                            )
                              ? "Replay"
                              : cargo
                                ? "Replace cargo"
                                : "Load parcel"}
                          </button>
                        )}
                      </div>
                    ))}
                  </>
                )}
                <p>
                  <a href={docs + links[2]} target="_blank" rel="noreferrer">
                    How graphs work ↗
                  </a>
                </p>
              </>
            )}
          </section>
        </div>
      )}
      {warning && <div className="dl-warning">{warning}</div>}
    </>
  );
}
