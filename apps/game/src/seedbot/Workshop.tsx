"use client";
import { GameTools, useGameMenu } from "@/components/GameFrame";
import { useContext, useEffect, useRef, useState } from "react";
import {
  Carrot,
  ChevronRight,
  Check,
  CodeXml,
  Factory,
  FlaskConical,
  Lightbulb,
  Lock,
  Map,
  Pause,
  Play,
  RadioTower,
  RotateCcw,
  RotateCw,
  Shapes,
  SkipBack,
  StepForward,
  Wrench,
  X,
} from "lucide-react";
import { Player, Profile } from "@/components/Navbar";
import Editor from "@/wild/Editor";
import { Island, type Kit } from "./Island";
import {
  assess,
  available,
  guide,
  missions,
  starter,
  tools,
  trace,
  zones,
  type Mission,
  type Language,
  type Core,
  type Zone,
} from "./campaign";
import { execute } from "./run";

const icons = {
  harvest: Carrot,
  mosaic: Shapes,
  forge: Factory,
  relay: RadioTower,
};
const label = { javascript: "JavaScript", python: "Python", sql: "SQL" };
const entries = Object.keys(zones) as Zone[];
type Props = { links: Record<string, string>; lang?: string };
type Assets = { core: Core; kit: Kit };
export function Workshop(props: Props) {
  const owner = useContext(Player),
    profile = useContext(Profile);
  const [assets, setAssets] = useState<Assets>(),
    [failed, fail] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/seedbot/core.wasm")
        .then((r) => r.arrayBuffer())
        .then((b) => WebAssembly.instantiate(b, {})),
      fetch("/seedbot/kit.json").then((r) => r.json()),
    ])
      .then(([{ instance }, kit]) => {
        const api = instance.exports;
        if (typeof api.__wasm_call_ctors === "function")
          api.__wasm_call_ctors();
        if (active) setAssets({ core: api as unknown as Core, kit });
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, []);
  if (failed || profile === null)
    return (
      <main className="wrap">
        Couldn’t load {failed ? "the island" : "your profile"}. Your save is
        untouched. <button onClick={() => location.reload()}>Retry</button>
      </main>
    );
  if (!assets || !owner) return <main className="wrap">Loading Seedbot…</main>;
  return (
    <Game key={owner} prefix={owner + ":seedbot:v1:"} {...props} {...assets} />
  );
}
function Game({
  prefix,
  links,
  lang,
  core,
  kit,
}: Props & Assets & { prefix: string }) {
  const [warning, warn] = useState("");
  function read(name: string) {
    return localStorage.getItem(prefix + name);
  }
  function store(name: string, value: string) {
    try {
      localStorage.setItem(prefix + name, value);
    } catch {
      warn("Storage unavailable. Changes will only last this session.");
    }
  }
  const [save, setSave] = useState<{
    done: string[];
    m: Mission;
    language: Language;
  }>();
  useEffect(() => {
    try {
      const done = missions
        .filter((m) => read("won:" + m.id) === "1")
        .map((m) => m.id);
      const last = read("last");
      const preferred = lang === "sql" ? "relay" : lang ? "harvest" : undefined;
      const m =
        missions.find(
          (x) =>
            x.id === last &&
            available(x, done) &&
            (!preferred || x.zone === preferred),
        ) ||
        missions.find(
          (x) =>
            x.zone === preferred && !done.includes(x.id) && available(x, done),
        ) ||
        missions.find((x) => x.zone === preferred) ||
        missions[0];
      setSave({
        done,
        m,
        language:
          (lang || read("language")) === "python" ? "python" : "javascript",
      });
    } catch {
      warn(
        "Couldn’t read this device’s progress. Enable local storage and reload.",
      );
    }
  }, [prefix, lang]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<"map" | "tools">("map");
  if (!save)
    return <main className="wrap">{warning || "Opening workshop…"}</main>;
  const { done, m, language } = save;
  const l = m.zone === "relay" ? "sql" : language;
  function choose(next: Mission, choice = language) {
    if (!available(next, done)) return;
    store("last", next.id);
    store("language", choice);
    setSave({ done, m: next, language: choice });
    dialog.current?.close();
    if (lang) window.history.replaceState(window.history.state, "", "/seedbot");
    if (next.id !== m.id) window.scrollTo(0, 0);
  }
  function win(code: string) {
    if (m.zone === "forge") store("tool:" + m.id + ":" + l, code);
    store("won:" + m.id, "1");
    setSave((s) =>
      s && !s.done.includes(m.id) ? { ...s, done: [...s.done, m.id] } : s,
    );
  }
  function open(p: typeof panel) {
    setPanel(p);
    dialog.current?.showModal();
  }
  const next =
    missions.find((x) => x.prerequisite === m.id) ||
    missions.find(
      (x) => !done.includes(x.id) && available(x, done) && x.id !== m.id,
    );
  return (
    <main className="seed">
      <GameTools>
        <small>
          {done.length} / {missions.length} complete
        </small>
        <button onClick={() => open("map")}>
          <Map /> Campaigns
        </button>
        <button onClick={() => open("tools")}>
          <Wrench /> Workshop
        </button>
      </GameTools>
      {warning && <p role="alert">{warning}</p>}
      {done.length === missions.length && (
        <p className="victory">
          All four islands restored. Pip’s workshop is complete. Replay a
          mission in another language or try your saved tools.
        </p>
      )}
      <MissionView
        key={m.id + l}
        {...{ core, kit, m, l, done, links, win, read, store }}
        change={(choice) => choose(m, choice)}
        next={next ? () => choose(next) : () => open("map")}
      />
      <dialog ref={dialog} aria-label="Seedbot navigation">
        <div className="row">
          <h2>{panel === "map" ? "Campaigns" : "Workshop"}</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          {done.length} of {missions.length} missions complete
        </p>
        {panel === "map" ? (
          entries.map((z) => {
            const Icon = icons[z],
              route = missions.filter((x) => x.zone === z);
            return (
              <section key={z}>
                <h3>
                  <Icon />
                  {zones[z][0]} ·{" "}
                  {route.filter((x) => done.includes(x.id)).length}/12
                </h3>
                <p>{zones[z][1]}</p>
                <div className="stages">
                  {route.map((x, i) => (
                    <button
                      key={x.id}
                      disabled={!available(x, done)}
                      aria-current={x.id === m.id}
                      onClick={() => choose(x)}
                    >
                      {done.includes(x.id) ? (
                        <Check />
                      ) : available(x, done) ? (
                        i + 1
                      ) : (
                        <Lock />
                      )}
                      {x.name}
                    </button>
                  ))}
                </div>
              </section>
            );
          })
        ) : (
          <>
            <p>
              Tools work across all four campaigns. Progress and code are saved
              in this browser for this player.
            </p>
            {tools.map(([id, name, desc]) => {
              const target = missions.find((x) => x.id === id)!;
              return (
                <section key={id}>
                  <h3>
                    {done.includes(id) ? <Check /> : <Lock />}
                    {name}
                  </h3>
                  <p>{desc}</p>
                  {!done.includes(id) && (
                    <button
                      onClick={() =>
                        choose(
                          missions.find(
                            (x) =>
                              x.zone === target.zone && !done.includes(x.id),
                          ) || target,
                        )
                      }
                    >
                      Unlock via {target.name} <ChevronRight />
                    </button>
                  )}
                </section>
              );
            })}
            <h3>Saved blueprints</h3>
            <p>
              Pass a Copper Works mission to keep a working program. Open it to
              test new readings.
            </p>
            {missions
              .filter((x) => x.zone === "forge" && done.includes(x.id))
              .map((x) => (
                <button
                  key={x.id}
                  onClick={() =>
                    choose(
                      x,
                      read("tool:" + x.id + ":" + language)
                        ? language
                        : language === "python"
                          ? "javascript"
                          : "python",
                    )
                  }
                >
                  {x.name}
                </button>
              ))}
          </>
        )}
      </dialog>
    </main>
  );
}
type MissionProps = Assets &
  Props & {
    m: Mission;
    l: Language;
    done: string[];
    change: (l: Language) => void;
    win: (code: string) => void;
    read: (key: string) => string | null;
    store: (key: string, value: string) => void;
    next: () => void;
  };
function MissionView({
  m,
  l,
  done,
  links,
  core,
  kit,
  change,
  win,
  read,
  store,
  next,
}: MissionProps) {
  const menuOpen = useGameMenu();
  const key = "draft:" + m.id + ":" + l;
  const [code, setCode] = useState(() => read(key) ?? starter(m, l));
  const [running, run] = useState(false),
    [playing, play] = useState(false),
    [step, seek] = useState(0),
    [turn, rotate] = useState(0);
  const [results, report] = useState<ReturnType<typeof assess>[]>([]),
    [index, select] = useState(0),
    [hint, reveal] = useState(0);
  const [custom, setCustom] = useState("2, 4, 6"),
    [bench, setBench] = useState("");
  const field = useRef<HTMLDivElement>(null);
  const [logs, setLogs] = useState<string[][]>([]);
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);
  const t = m.cases[index],
    result = results[index],
    zone = m.zone;
  const n = typeof t.input === "number" ? t.input : 5;
  const path = result?.path || [];
  const frames = trace(
    core,
    n,
    zone === "forge" ? path.slice(0, 25).map((_, i) => i) : path,
  );
  const frame = frames[step] || frames[0],
    last = frames.length - 1;
  useEffect(() => {
    if (!playing || menuOpen) return;
    if (step >= last) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(step + 1), 210);
    return () => clearTimeout(timer);
  }, [playing, step, last, menuOpen]);
  function edit(value: string) {
    setCode(value);
    store(key, value);
    report([]);
    play(false);
    seek(0);
  }
  function view(i: number) {
    select(i);
    seek(0);
    play(false);
  }
  function start(test = false) {
    if (running) return;
    const input = custom.trim()
      ? custom.split(",").map((x) => (x.trim() ? Number(x) : NaN))
      : [];
    if (
      test &&
      (input.length > 16 ||
        input.some((x) => !Number.isInteger(x) || x < 0 || x > 99))
    ) {
      setBench("Enter up to 16 numbers from 0 to 99, separated by commas.");
      return;
    }
    const source = test ? read("tool:" + m.id + ":" + l) : code;
    if (!source) {
      if (test) setBench("Pass this mission in " + label[l] + " first.");
      return;
    }
    if (!test && source === starter(m, l) && source.includes("___")) {
      report(
        m.cases.map((t) =>
          assess(m, t, { error: "Replace the ___ in the starter. " + m.hint }),
        ),
      );
      seek(0);
      play(false);
      setLogs([]);
      return;
    }
    run(true);
    play(false);
    seek(0);
    if (!test) report([]);
    cancel.current = execute(
      l,
      source,
      test ? [{ ...t, input }] : m.cases,
      (rows) => {
        run(false);
        if (test) {
          setBench(rows[0].error || JSON.stringify(rows[0].actual));
          return;
        }
        const checked = rows.map((r, i) => assess(m, m.cases[i], r));
        setLogs(rows.map((r) => r.lines || []));
        report(checked);
        const bad = checked.findIndex((r) => !r.pass);
        const selected = bad < 0 ? index : bad;
        select(selected);
        play(checked[selected].path.length > 0);
        if (bad < 0) {
          win(source);
          if (matchMedia("(max-width:820px)").matches)
            field.current?.scrollIntoView({ block: "start" });
        }
      },
      done.includes("basket") && l !== "sql",
    );
  }
  const Icon = icons[zone],
    route = missions.filter((x) => x.zone === zone),
    reward = tools.find(([id]) => id === m.id);
  const passed = results.length > 0 && results.every((x) => x.pass);
  const firstBad = results.findIndex((x) => !x.pass);
  const snippet =
    l === "sql"
      ? "SELECT id FROM towers WHERE power > 1 ORDER BY id"
      : l === "python"
        ? "for x in [1, 3]:\n    out.append(x + 1)"
        : "for (const x of [1, 3]) {\n  out.push(x + 1);\n}";
  return (
    <div className="panes">
      <div className="field" ref={field}>
        <div className="world">
          <Island
            {...{ core, kit, zone, n, frame, path, turn }}
            sites={t.sites}
          />
          <div className="hud">
            <span>
              <Icon />
              {zones[zone][0]}
            </span>
            <button aria-label="Rotate island" onClick={() => rotate(turn + 1)}>
              <RotateCw />
            </button>
          </div>
          <div className="readout">
            Pip · Tile {frame.cell}　/　{frame.count} actions
          </div>
        </div>
        <div className="transport">
          <button
            disabled={!last}
            onClick={() => {
              seek(0);
              play(false);
            }}
            aria-label="Rewind"
          >
            <RotateCcw />
          </button>
          <button
            disabled={!last}
            onClick={() => {
              if (step === last) seek(0);
              play(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
            {playing ? "Pause" : "Replay"}
          </button>
          {done.includes("even") && (
            <button
              disabled={!step}
              onClick={() => {
                play(false);
                seek(step - 1);
              }}
              aria-label="Back one step"
            >
              <SkipBack />
            </button>
          )}
          <button
            disabled={step >= last}
            onClick={() => {
              play(false);
              seek(step + 1);
            }}
          >
            <StepForward />
            Step
          </button>
          <input
            type="range"
            aria-label="Playback position"
            value={step}
            max={last}
            disabled={!last}
            onChange={(e) => {
              play(false);
              seek(+e.target.value);
            }}
          />
        </div>
        <div className="telemetry">
          <div className="row">
            <h3>{done.includes("stripe") ? "Case browser" : "Mission data"}</h3>
            {done.includes("stripe") && (
              <select
                aria-label="Test world"
                value={index}
                onChange={(e) => view(+e.target.value)}
              >
                {m.cases.map((_, i) => (
                  <option key={i} value={i}>
                    Case {i + 1}
                  </option>
                ))}
              </select>
            )}
          </div>
          <p>
            {zone === "relay"
              ? "towers (id, power, sector)"
              : zone === "mosaic"
                ? "Grid width"
                : "values"}{" "}
            <code>{t.label}</code>
          </p>
          <p>
            Target <code>{JSON.stringify(t.want)}</code>
          </p>
          {result && (
            <p>
              Returned <code>{JSON.stringify(path)}</code>
            </p>
          )}
          {passed && (
            <p className="mobileResult">
              All four cases passed · {reward ? reward[1] + " ready · " : ""}
              <button onClick={next}>
                Continue <ChevronRight />
              </button>
            </p>
          )}
          {result && logs[index]?.length > 0 && (
            <pre>
              Flight log{"\n"}
              {logs[index].join("\n")}
            </pre>
          )}
          {done.includes("even") && result && (
            <div className="debug">
              Debugger · {frame.count} applied · next{" "}
              {path[frame.count] ?? "end"} · expected{" "}
              {t.want[frame.count] ?? "end"}
              {!result.pass && (
                <button
                  onClick={() => {
                    play(false);
                    seek(
                      Math.max(
                        0,
                        frames.findLastIndex((f) => f.count === result.index),
                      ),
                    );
                  }}
                >
                  Jump to mismatch
                </button>
              )}
            </div>
          )}
          {done.includes("basket") && results.length > 0 && (
            <details>
              <summary>
                Flight log · {results.filter((x) => x.pass).length}/4 passed
              </summary>
              {results.map((r, i) => (
                <p key={i}>
                  <button onClick={() => view(i)}>
                    Case {i + 1} {r.pass ? "✓" : "×"}
                  </button>{" "}
                  {r.error || JSON.stringify(r.path)}
                </p>
              ))}
              <p>
                Route ·{" "}
                {frames
                  .slice(0, step + 1)
                  .map((f) => f.cell)
                  .join(" → ")}
              </p>
            </details>
          )}
        </div>
      </div>
      <div className="console">
        <div className="eyebrow">
          Mission {String(route.indexOf(m) + 1).padStart(2, "0")} / 12{" "}
          {done.includes(m.id)
            ? " · Solved"
            : reward
              ? " · Unlock " + reward[1]
              : ""}
        </div>
        <h1>{m.name}</h1>
        <p>{zones[zone][1]}</p>
        <div className="learn">
          <h3>
            <Lightbulb />
            Field lesson
          </h3>
          <p>{m.lesson}</p>
          <details>
            <summary>How to write it</summary>
            <p>
              {l === "sql"
                ? "Read one id per matching row, sorted low to high."
                : "solve receives the input. A list holds items in order. Start out as an empty list []. This loop adds one to each number, producing [2, 4]."}
            </p>
            <pre>{snippet}</pre>
            <p>
              {l === "python"
                ? "The colon starts a block. Indent the repeated line. Move return out one level to send back the whole list."
                : l === "javascript"
                  ? "Braces group the repeated lines. push adds one item. Put return after the loop to send back the whole list."
                  : "Use one SELECT or WITH query. The result becomes Pip’s route."}
            </p>
          </details>
          <a href={links[guide(m, l)]} target="_blank" rel="noreferrer">
            Read the worked lesson ↗
          </a>
        </div>
        <p className="goal">{m.goal}</p>
        {m.id === "basket" && (
          <p>
            Replace <code>___</code> with the name holding the current tile.{" "}
            {l === "python" ? "append" : "push"} adds it to the list. Keep the
            surrounding code.
          </p>
        )}
        <div className="row">
          <h3>
            <CodeXml />
            Program
          </h3>
          {zone === "relay" ? (
            <b>SQLite</b>
          ) : (
            <select
              aria-label="Language"
              disabled={running}
              value={l}
              onChange={(e) => change(e.target.value as Language)}
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
            </select>
          )}
          <button disabled={running} onClick={() => edit(starter(m, l))}>
            Reset
          </button>
        </div>
        {done.includes("basket") && l !== "sql" && (
          <p className="logtip">
            Inspect a value with{" "}
            <code>
              {l === "python" ? "print" : "console.log"}(
              {zone === "mosaic" ? "r, c" : "values"})
            </code>
            . The flight log shows the first 32 lines.
          </p>
        )}
        <Editor language={l} value={code} locked={running} change={edit} />
        <div className="actions">
          <button
            className="launch"
            disabled={!code.trim()}
            onClick={() => {
              if (running) {
                cancel.current();
                run(false);
              } else start();
            }}
          >
            <Play />
            {running ? "Stop" : "Run code"}
          </button>
          <button onClick={() => reveal(hint === 3 ? 0 : hint + 1)}>
            <Lightbulb />
            {["Hint", "More help", "Show solution", "Hide help"][hint]}
          </button>
        </div>
        <div aria-live="polite">
          {running ? (
            "Checking in a local sandbox…"
          ) : passed ? (
            <div className="success">
              <b>
                All four cases passed
                {reward ? " · " + reward[1] + " ready" : ""}
              </b>
              <button onClick={next}>
                {m === route.at(-1) ? "Island complete" : "Next mission"}{" "}
                <ChevronRight />
              </button>
            </div>
          ) : firstBad >= 0 ? (
            <div className="problem">
              Case {firstBad + 1} · {results[firstBad].error}
            </div>
          ) : (
            ""
          )}
        </div>
        {hint > 0 && (
          <div className="learn">
            <p>{m.hint}</p>
            {hint >= 2 && (
              <p>
                Trace the first case. Input <code>{m.cases[0].label}</code>{" "}
                should produce <code>{JSON.stringify(m.cases[0].want)}</code>.{" "}
                {l === "sql"
                  ? "Check which rows survive before sorting."
                  : zone === "mosaic"
                    ? "Use a nested loop. Test the coordinates before appending the tile."
                    : "Use a for loop for one pass. If positions matter, count from 0."}
              </p>
            )}
            {hint === 3 && <pre>{m.answer[l]}</pre>}
          </div>
        )}
        {zone === "forge" && done.includes("boost") && done.includes(m.id) && (
          <section className="learn">
            <h3>
              <FlaskConical />
              Test bench
            </h3>
            <p>Try the last passing {label[l]} blueprint on your readings.</p>
            <input
              aria-label="Custom readings"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
            />
            <button disabled={running} onClick={() => start(true)}>
              Use tool
            </button>
            <pre>{bench}</pre>
          </section>
        )}
      </div>
    </div>
  );
}
