"use client";
import { lands } from "./atlas";
import { Workshop, RouteMap, type Library } from "./Workshop";
import { Experiment } from "./Experiment";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Compass,
  Heart,
  Map as Atlas,
  Pause,
  Play,
  Swords,
  Wind,
  X,
  Navigation,
  ChevronRight,
} from "lucide-react";
import { useJournal } from "../wild/useJournal";
import { keyOf } from "../wild/checkpoints";
import { docs } from "../lib/world";
import { Challenge } from "../wild/Challenge";
import { Radar } from "./Radar";
import { orderProgress, stops } from "./order";
import { workshops } from "./workshops";
import { City, restorePoint, stop } from "./engine";
import { districts } from "./districts";
import { painter } from "./paint";
import { distance } from "../wild/field";
type Panel =
  | "workshop"
  | "map"
  | "guide"
  | "pause"
  | "combat"
  | "fallen"
  | "cleared"
  | null;
const abilities = [
  [3, "Long blade · wider reach"],
  [6, "Fleet feet · shorter dash cooldown"],
  [9, "Vitality · two extra hearts"],
  [18, "Express courier · faster running"],
  [24, "Flurry · faster strikes"],
] as const;
function positionKey(owner: string | null) {
  return keyOf(owner) + ":city-position";
}
function store(f: City, owner: string | null) {
  try {
    localStorage.setItem(
      positionKey(owner),
      JSON.stringify({ ...f.hero, version: 2 }),
    );
  } catch {}
}
export function World({
  lessons,
  files,
}: {
  files: Library;
  lessons: Record<string, string>;
}) {
  const [field, open] = useState<City>();
  const { save, status, persist } = useJournal("city", (value) => {
    let point;
    try {
      point = JSON.parse(
        localStorage.getItem(positionKey(value.owner)) || "null",
      );
    } catch {}
    open(new City(value.marks, restorePoint(point) ?? stop(0, 0)));
  });
  if (!save || !field)
    return (
      <main className="wrap trial">
        <p>{status}</p>
        {status.includes("unavailable") && (
          <button onClick={() => location.reload()}>Retry load</button>
        )}
      </main>
    );
  return (
    <Game
      files={files}
      earned={save.marks}
      f={field}
      owner={save.owner}
      status={status}
      lessons={lessons}
      earn={(mark) =>
        persist({ ...save, marks: [...new Set([...save.marks, mark])] })
      }
      retry={() => persist(save)}
    />
  );
}
function Game({
  files,
  earned,
  f,
  owner,
  status,
  lessons,
  earn,
  retry,
}: {
  files: Library;
  earned: string[];
  f: City;
  owner: string | null;
  status: string;
  lessons: Record<string, string>;
  earn: (mark: string) => void;
  retry: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [panel, set] = useState<Panel>(null);
  const followed = useRef(false);
  const state = useRef<Panel>(null);
  const dirty = useRef(true);
  const [guided, guideOrder] = useState(() => {
    try {
      return localStorage.getItem(positionKey(owner) + ":path") !== "hunt";
    } catch {
      return true;
    }
  });
  const hunt = useRef(false);
  useEffect(() => {
    hunt.current = !guided || !orderProgress(earned).next;
    dirty.current = true;
  }, [guided, earned]);
  function track(order: boolean) {
    guideOrder(order);
    try {
      localStorage.setItem(
        positionKey(owner) + ":path",
        order ? "order" : "hunt",
      );
    } catch {}
  }
  const [hud, update] = useState(() => snapshot(f));
  const stick = useRef<HTMLDivElement>(null);
  function panelTo(next: Panel) {
    f.reset();
    dirty.current = true;
    state.current = next;
    set(next);
    stick.current?.style.removeProperty("transform");
    if (!next) canvas.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const surface = canvas.current!;
    const scene = painter(surface);
    let frame = 0,
      then = performance.now(),
      last = 0,
      lastSave = 0,
      disposed = false;
    const observer = new ResizeObserver(() => {
      scene.resize();
      scene.draw(f, hunt.current);
    });
    observer.observe(surface);
    function loop(now: number) {
      if (disposed) return;
      const dt = Math.min(0.04, Math.max(0, (now - then) / 1000));
      then = now;
      if (
        !state.current &&
        (dirty.current ||
          f.started ||
          f.keys.size ||
          f.queued.size ||
          f.stick.x ||
          f.stick.y)
      ) {
        dirty.current = false;
        f.tick(dt);
        scene.draw(f, hunt.current);
        if (now - last > 125 || f.fight || f.fallen) {
          last = now;
          const v = snapshot(f);
          update((old) =>
            old.hp === v.hp &&
            old.zone === v.zone &&
            old.section === v.section &&
            old.near === v.near &&
            old.x === v.x &&
            old.y === v.y &&
            old.step === v.step &&
            old.charge === v.charge &&
            old.ready === v.ready &&
            old.target === v.target
              ? old
              : v,
          );
        }
        if (f.fight) panelTo("combat");
        else if (f.fallen) panelTo("fallen");
        if (now - lastSave > 3500 && f.started) {
          lastSave = now;
          store(f, owner);
        }
      }
      frame = requestAnimationFrame(loop);
    }
    frame = requestAnimationFrame(loop);
    function press(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "KeyE" && !e.repeat && !state.current && f.near) {
        e.preventDefault();
        panelTo("workshop");
        return;
      }
      if (
        ["Escape", "KeyM", "KeyG"].includes(e.code) &&
        !e.repeat &&
        (!state.current ||
          ["workshop", "map", "guide", "pause", "cleared"].includes(
            state.current,
          ))
      ) {
        e.preventDefault();
        panelTo(
          state.current
            ? null
            : e.code === "KeyM"
              ? "map"
              : e.code === "KeyG"
                ? "guide"
                : "pause",
        );
        return;
      }
      if (
        state.current ||
        ![
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "Space",
          "KeyJ",
          "ShiftLeft",
          "ShiftRight",
        ].includes(e.code)
      )
        return;
      if (e.code === "Space" && e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      f.keys.add(e.code);
      if (!e.repeat) f.queued.add(e.code);
    }
    function release(e: KeyboardEvent) {
      f.keys.delete(e.code);
    }
    function pause() {
      store(f, owner);
      if (!state.current) panelTo("pause");
    }
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", pause);
    window.addEventListener("pagehide", pause);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      store(f, owner);
      f.reset();
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", pause);
      window.removeEventListener("pagehide", pause);
      scene.cache.clear();
    };
  }, [f, owner]);
  function travel(i: number, section = 1) {
    f.travel(i, section);
    store(f, owner);
    update(snapshot(f));
    panelTo(null);
  }
  function follow(zone: number, section = 1) {
    track(true);
    travel(zone, section);
    panelTo("workshop");
  }
  useEffect(() => {
    if (followed.current) return;
    followed.current = true;
    const trackName = new URLSearchParams(location.search).get("track");
    if (trackName === "order") {
      const [z, k] = orderProgress(earned).next ?? stops[0];
      follow(z, k);
    } else if (trackName === "hunt") track(false);
    else if (trackName === "map") panelTo("map");
    if (trackName) history.replaceState(history.state, "", location.pathname);
  }, []);
  function drag(e: PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    if (e.type === "pointerdown") el.setPointerCapture(e.pointerId);
    if (!el.hasPointerCapture(e.pointerId)) return;
    const b = el.getBoundingClientRect();
    const x = ((e.clientX - b.x) / b.width) * 2 - 1,
      y = ((e.clientY - b.y) / b.height) * 2 - 1;
    const scale = Math.max(1, Math.hypot(x, y));
    f.stick = { x: x / scale, y: y / scale };
    if (stick.current)
      stick.current.style.transform =
        "translate(" + f.stick.x * 30 + "px," + f.stick.y * 30 + "px)";
  }
  function hold(k: string) {
    return {
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        f.keys.add(k);
        f.queued.add(k);
      },
      onLostPointerCapture: () => f.keys.delete(k),
    };
  }
  const d = districts[hud.zone],
    m = f.fight;
  const count = (idx: number) =>
    f.actors.filter((a) => a.idx === idx && a.road < 0 && f.marks.has(a.mark))
      .length;
  const total = f.seals;
  const next = districts.findIndex((_, i) => count(i) < 3);
  const remaining = abilities.find(([n]) => n > total);
  const done = count(hud.zone) === 3;
  const order = orderProgress(earned);
  const destination = order.next;
  const tracing = guided && destination;
  const here =
    destination &&
    destination[0] === hud.zone &&
    destination[1] === hud.section;
  const guide = docs + lessons[d.tasks[0].lesson];
  return (
    <main className="city">
      <header className="c-top">
        <a href="/play" aria-label="All games">
          <ArrowLeft size={16} /> Games
        </a>
        <b>
          <Compass size={21} /> Saffron City
        </b>
        <span className="c-save">
          {status.includes("retry") ? (
            <button onClick={retry}>{status}</button>
          ) : (
            status
          )}
        </span>
        <button onClick={() => panelTo("guide")}>
          <BookOpen size={18} /> Guide
        </button>
        <button onClick={() => panelTo("map")}>
          <Atlas size={18} /> Map
        </button>
        <button aria-label="Pause" onClick={() => panelTo("pause")}>
          <Pause size={17} />
        </button>
      </header>
      <div className="c-field">
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label="Saffron City. Press E to talk near a guide. Use arrows or WASD to move, Space to strike, Shift to dash, M for map and G for the guide."
          onPointerDown={() => canvas.current?.focus()}
        />
        <div className="c-hud">
          <small>
            {hud.zone + 1} / 12　·　{d.place}
          </small>
          <h1>{lands[hud.zone][hud.section + 1]}</h1>
          <div>
            {Array.from({ length: f.max }, (_, i) => (
              <Heart
                key={i}
                size={15}
                color="#ff867b"
                fill={i < hud.hp ? "#ff867b" : "transparent"}
              />
            ))}{" "}
            {hud.charge > 0 && <strong>2× {hud.charge}</strong>}
          </div>
        </div>
        <button
          className="c-radar"
          aria-label="Open city atlas"
          onClick={() => panelTo("map")}
        >
          <Radar f={f} earned={earned} />
          {total}/36 seals
        </button>
        {!panel && hud.near && (
          <button className="c-talk" onClick={() => panelTo("workshop")}>
            {tracing && here
              ? order.count === 0
                ? "Start here · Build a basket"
                : "Continue order 42"
              : "Talk to " + lands[hud.zone][0] + " · Workshop"}{" "}
            <kbd>E</kbd>
          </button>
        )}
        {!panel && (
          <div className="c-pad">
            <div
              className="c-stick"
              onPointerDown={drag}
              onPointerMove={drag}
              onLostPointerCapture={() => {
                f.stick = { x: 0, y: 0 };
                stick.current?.style.removeProperty("transform");
              }}
            >
              <div ref={stick} />
            </div>
            <button
              aria-label="Dash"
              {...hold("ShiftLeft")}
              style={{ opacity: hud.ready ? 1 : 0.55 }}
            >
              <Wind />
            </button>
            <button aria-label="Strike" {...hold("Space")}>
              <Swords size={29} />
            </button>
          </div>
        )}
      </div>
      <footer className="c-foot">
        {tracing ? (
          <button onClick={() => follow(tracing[0], tracing[1])}>
            <Navigation size={18} />
            <span>
              <b>
                Order 42 · {order.count}/{stops.length}
              </b>
              <small>
                {order.count === 0
                  ? "Two tofu bowls for Mina and Ali"
                  : workshops[tracing[0]][tracing[1]].title}
              </small>
            </span>
            <ChevronRight size={17} />
          </button>
        ) : (
          <button onClick={() => panelTo(done ? "map" : "guide")}>
            <Navigation size={18} />
            <span>
              <b>
                {done
                  ? "District restored · Choose a destination"
                  : d.place + " · " + count(hud.zone) + "/3"}
              </b>
              <small>
                {done
                  ? next < 0
                    ? "All 36 seals earned"
                    : "Next stop · " + districts[next].name
                  : "Follow the arrow · " +
                    hud.target +
                    " · " +
                    hud.step +
                    " m"}
              </small>
            </span>
            <ChevronRight size={17} />
          </button>
        )}
        <span className="c-keys">
          WASD / arrows　 Move　 ·　 Space　 Strike　 ·　 Shift　 Dash
        </span>
        <span className="c-fingers">
          Drag to move
          <br />
          Hold swords to strike
        </span>
      </footer>
      {panel === "combat" && m && (
        <div className="encounter">
          <div key={m.mark} className="encounter-body">
            <small>
              {d.name} / {m.name} · Order 42
            </small>
            <Challenge
              context={m.road >= 0 ? "Road drill · " + m.language : d.place}
              language={m.language}
              task={m.task}
              lesson={docs + lessons[m.task.lesson]}
              leave={() => {
                f.resolve(false);
                update(snapshot(f));
                panelTo(null);
              }}
              win={() => {
                earn(m.mark);
                f.resolve(true);
                update(snapshot(f));
                panelTo(m.road < 0 && count(m.idx) === 3 ? "cleared" : null);
              }}
            />
          </div>
        </div>
      )}
      {panel && panel !== "combat" && (
        <div className="encounter">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="City journal"
            className="encounter-body c-card"
            key={panel + ":" + hud.zone + ":" + hud.section}
            ref={(el) => {
              if (el && el.parentElement && !el.dataset.open) {
                el.dataset.open = "yes";
                el.parentElement.scrollTop = 0;
                el.querySelector("button")?.focus({ preventScroll: true });
              }
            }}
          >
            <div className="c-row">
              <small>Saffron City · Order 42</small>
              {panel !== "fallen" && (
                <button aria-label="Close" onClick={() => panelTo(null)}>
                  <X size={19} />
                </button>
              )}
            </div>
            {panel === "workshop" ? (
              <Workshop
                zone={hud.zone}
                section={hud.section}
                earned={earned}
                files={files}
                win={earn}
                travel={follow}
                lesson={guide}
              />
            ) : panel === "map" ? (
              <>
                <h2>City atlas</h2>
                <RouteMap
                  zone={hud.zone}
                  section={hud.section}
                  earned={earned}
                  travel={follow}
                />
                <button
                  className="hunt-path"
                  onClick={() => {
                    track(false);
                    panelTo(null);
                  }}
                >
                  Hunt guards · Track the nearest enemy →
                </button>
                <h3>World travel</h3>
                <p>
                  Walk across district lines or choose a stop to travel and
                  heal. Flags mark workshops. Green flags are solved. Red dots
                  mark three district guards. Mint dots are optional road fights
                  that revisit the language exercises.
                </p>
                <div className="c-atlas">
                  {[0, 1, 2, 3, 7, 6, 5, 4, 8, 9, 10, 11].map((i) => (
                    <button
                      key={i}
                      onClick={() => {
                        track(false);
                        travel(i);
                      }}
                      aria-current={i === hud.zone ? "location" : undefined}
                      style={{
                        borderTopColor: "hsl(" + districts[i].hue + " 65% 65%)",
                      }}
                    >
                      <small>
                        {i + 1} · {count(i) === 3 ? "✓" : count(i) + "/3"}
                      </small>
                      <b>{districts[i].place}</b>
                      <span>{districts[i].name}</span>
                    </button>
                  ))}
                </div>
                <p>
                  {total} of 36 seals · {f.marks.size - total}/72 road drills ·{" "}
                  {remaining
                    ? "Next at " + remaining[0] + " — " + remaining[1]
                    : "All abilities unlocked"}
                </p>
                <button onClick={() => panelTo("guide")}>
                  Read current district guide
                </button>
              </>
            ) : panel === "guide" ? (
              <>
                <h2>{d.place}</h2>
                <button className="gold" onClick={() => panelTo("workshop")}>
                  Explore {lands[hud.zone][hud.section + 1]} · source code
                </button>
                <p>{d.story}</p>
                <pre>{d.code}</pre>
                <Experiment id={d.id} />
                <a href={guide} target="_blank" rel="noreferrer">
                  Open the lesson and practice ↗
                </a>
                <p>
                  This city simulates a single order. For the running services,
                  open the{" "}
                  <a
                    href={
                      docs +
                      "/docs/Saffron/Saffron%20Capstone%20-%20Run%20the%20City"
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    local lab
                  </a>
                  .
                </p>
                <button className="gold" onClick={() => panelTo(null)}>
                  Return to {d.name}
                </button>
              </>
            ) : panel === "fallen" ? (
              <>
                <h2>Back to the station</h2>
                <p>
                  Your seals are safe. Move sideways when a red line appears or
                  dash through the volley.
                </p>
                <button className="gold" onClick={() => travel(hud.zone)}>
                  Recover at {d.name}
                </button>
              </>
            ) : panel === "cleared" ? (
              <>
                <h2>
                  {next < 0 ? "Order 42 delivered" : d.name + " restored"}
                </h2>
                <p>{d.story}</p>
                <p>
                  {total}/36 seals ·{" "}
                  {abilities.find(([n]) => n === total)?.[1] ||
                    "District complete"}
                </p>
                {next >= 0 ? (
                  <button className="gold" onClick={() => travel(next)}>
                    Travel to {districts[next].name} →
                  </button>
                ) : (
                  <a href={docs + "/interviews/job-board"}>
                    Try the service interviews ↗
                  </a>
                )}
              </>
            ) : (
              <>
                <h2>Paused</h2>
                <button className="gold" onClick={() => panelTo(null)}>
                  <Play size={16} /> Resume
                </button>
                <p>
                  <a href="/play">All games</a> ·{" "}
                  <a href="/incidents">Investigate a payment incident</a>
                </p>
                <p>
                  Open Map to follow order 42, travel to a workshop or hunt
                  guards. Press E near a guide or tap the workshop button.
                </p>
                <p>
                  Clear three guards in each district. Approach a guard and hold
                  strike. Solve its puzzle to earn a seal. A successful answer
                  powers your next three hits. Dash to avoid incoming shots.
                </p>
                {abilities.map(([n, text]) => (
                  <div key={n}>
                    {total >= n ? <Check size={15} /> : n + " seals"} · {text}
                  </div>
                ))}
                <p>
                  {status.includes("retry") ? (
                    <button onClick={retry}>{status}</button>
                  ) : (
                    status
                  )}
                </p>
                <a href="/progress">Your progress</a> ·{" "}
                <a href="/adventure">Language adventures</a>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
function snapshot(f: City) {
  const target = f.target();
  return {
    zone: f.zone,
    section: f.section,
    near: f.near,
    x: Math.round(f.hero.x / 32),
    y: Math.round(f.hero.y / 32),
    hp: f.hp,
    charge: f.charge,
    ready: f.dashWait <= 0,
    target: target?.name,
    step: target ? Math.round(distance(f.hero, target) / 8) : 0,
  };
}
