import { useState } from "react";
import { workshops } from "./workshops";
import { lands, flows } from "./atlas";
import { districts } from "./districts";

export type Library = Record<string, string>;
export type Travel = (zone: number, section?: number) => void;
const stops = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 0],
  [2, 1],
  [2, 2],
  [3, 0],
  [3, 1],
  [3, 2],
  [4, 0],
  [4, 1],
  [4, 2],
  [5, 2],
  [5, 0],
  [5, 1],
  [11, 0],
  [11, 1],
  [11, 2],
];
const records = [
  "dish_id 7 · quantity 2 · tofu",
  "POST /orders · key lunch-42",
  "route matched → /orders",
  "application/json · basket read",
  "gateway → kitchen:8000/orders",
  "quantity 2 ✓ · topping tofu ✓",
  "(800 + 200) × 2 = 2,000 cents",
  "lunch-42 → look for a prior receipt",
  "lock held · no prior receipt",
  "rice bowls in stock · 12 → 10",
  "order 42 · placed + order-42-placed",
  "outbox · publication time empty",
  "orders.v1 · key 42 · order-42-placed",
  "dispatch reads event → job pending",
  "one job · event_id order-42-placed",
  "attempt 1 · running · 15s lease",
  "job done · order 42 accepted",
  "accepted → in_transit",
  "GET /orders/42 · in_transit",
  "delivered · 2,000 cents",
];
function highlight(line: string) {
  return line
    .split(
      /("[^"]*"|'[^']*'|\b(?:async|await|const|return|if|else|def|with|for|in|from|import|True|False|None|INSERT|INTO|SELECT|UPDATE|SET|WHERE|FROM|AND|OR|NULL|RETURNING|JOIN|CREATE|TABLE|ORDER|BY|DEFAULT|AS|PRIMARY|KEY|\d+)\b)/g,
    )
    .map((v, i) =>
      i % 2 ? (
        <span
          key={i}
          style={{
            color: /^['"]/.test(v)
              ? "#a6e5b9"
              : /^\d/.test(v)
                ? "#ffc482"
                : "#c9adff",
          }}
        >
          {v}
        </span>
      ) : (
        v
      ),
    );
}
export function Workshop({
  zone,
  section,
  files,
  earned,
  win,
  travel,
  lesson,
}: {
  zone: number;
  section: number;
  files: Library;
  earned: string[];
  win: (id: string) => void;
  travel: Travel;
  lesson: string;
}) {
  const s = workshops[zone][section],
    i = stops.findIndex(([a, b]) => a === zone && b === section);
  const [full, setFull] = useState(false),
    [file, setFile] = useState(s.file),
    [answer, choose] = useState(-1);
  const ok = answer === s.right,
    passed = earned.includes(s.id);
  const next = stops[i + 1];
  const lines = files[file].split("\n");
  return (
    <section className="workshop">
      <small>
        {lands[zone][0]} · {lands[zone][section + 1]}{" "}
        {passed ? " · ✓ Solved" : ""}
      </small>
      <h2>{s.title}</h2>
      {i >= 0 && (
        <div className="receipt">
          <small>
            Follow order 42 · example {i + 1} / {stops.length}
          </small>
          <code>{i ? records[i - 1] : "Two tofu bowls"}</code>↓
          <code>{records[i]}</code>
        </div>
      )}
      <p>{s.story}</p>
      <div className="c-row">
        <strong>
          {file} {full ? "" : "· " + s.start + "–" + s.end}
        </strong>
        <button
          onClick={() => {
            setFile(s.file);
            setFull(!full);
          }}
        >
          {full ? "Back to excerpt" : "Browse lab files"}
        </button>
      </div>
      {full && (
        <select
          value={file}
          aria-label="Lab file"
          onChange={(e) => setFile(e.target.value)}
        >
          {Object.keys(files).map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      )}
      <pre className="source-view" key={String(full) + file}>
        {lines.map((line, n) => {
          const focus = file === s.file && n + 1 >= s.start && n + 1 <= s.end;
          return full || focus ? (
            <code key={n} className={full && focus ? "lit" : ""}>
              <i>{n + 1}</i>
              <span>{highlight(line)}</span>
            </code>
          ) : null;
        })}
      </pre>
      <a
        href={
          "https://github.com/armansepas/break-point/blob/main/labs/saffron/" +
          file +
          (full ? "" : "#L" + s.start + "-L" + s.end)
        }
        target="_blank"
        rel="noreferrer"
      >
        Open original on GitHub ↗
      </a>
      <h3>{s.question}</h3>
      <details>
        <summary>Give me a hint</summary>
        <p>{s.hint}</p>
      </details>
      <div className="answers">
        {s.choices.map((choice, n) => (
          <button
            aria-pressed={answer === n}
            disabled={ok}
            key={choice}
            onClick={() => {
              choose(n);
              if (n === s.right && !passed) win(s.id);
            }}
          >
            {choice}
          </button>
        ))}
      </div>
      {answer !== -1 && (
        <p role="status">{ok ? "✓ " + s.why : "Try again. " + s.hint}</p>
      )}
      <a href={lesson} target="_blank" rel="noreferrer">
        Read the lesson and worked example ↗
      </a>
      {next && (
        <button
          className="gold follow"
          onClick={() => travel(next[0], next[1])}
        >
          Follow the order → {lands[next[0]][next[1] + 1]}
        </button>
      )}
      {i === stops.length - 1 && (
        <button className="gold follow" onClick={() => travel(8, 1)}>
          Inspect the delivery report →
        </button>
      )}
    </section>
  );
}
export function RouteMap({
  zone,
  section,
  earned,
  travel,
}: {
  zone: number;
  section: number;
  earned: string[];
  travel: Travel;
}) {
  const [flow, pick] = useState(0);
  const route = flows[flow];
  return (
    <section className="routes">
      <h3>Follow a pipeline</h3>
      <select
        aria-label="Pipeline"
        value={flow}
        onChange={(e) => pick(Number(e.target.value))}
      >
        {flows.map((r, i) => (
          <option value={i} key={i}>
            {r.title}
          </option>
        ))}
      </select>
      <div className="pipeline">
        {route.route.map((z, i) => (
          <button
            key={z}
            aria-current={z === zone ? "location" : undefined}
            onClick={() => travel(z)}
          >
            <b>{districts[z].place}</b>
            <small>
              {route.edges[i] ? "→ " + route.edges[i] : "End of route"}
            </small>
          </button>
        ))}
      </div>
      <h3>{districts[zone].place} · local workshops</h3>
      <p>
        Walk west or east, or jump to a guide. Tap Talk or press E beside them
        to inspect the service and try a question.
      </p>
      <div className="work-stops">
        {workshops[zone].map((s, k) => (
          <button
            key={k}
            onClick={() => travel(zone, k)}
            aria-current={k === section ? "location" : undefined}
          >
            <small>
              {["West", "Centre", "East"][k]} {earned.includes(s.id) ? "✓" : ""}
            </small>
            <strong>{lands[zone][k + 1]}</strong>
            {s.title}
          </button>
        ))}
      </div>
      <p>
        {earned.filter((m) => m.startsWith("workshop/")).length}/36 workshops ·{" "}
        {stops.filter(([a, b]) => earned.includes(workshops[a][b].id)).length}
        /20 order steps
      </p>
      <button
        className="gold"
        onClick={() => {
          const [z, s] =
            stops.find(([a, b]) => !earned.includes(workshops[a][b].id)) ??
            stops[0];
          travel(z, s);
        }}
      >
        Trace order 42 · next unsolved step →
      </button>
    </section>
  );
}
