import { useState } from "react";
import { workshops } from "./workshops";
import { lands, flows } from "./atlas";
import { districts } from "./districts";

export type Library = Record<string, string>;
export type Travel = (zone: number, section?: number) => void;
import { stops, records, orderProgress } from "./order";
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
  const next =
    i < 0
      ? undefined
      : (stops
          .slice(i + 1)
          .find(([z, k]) => !earned.includes(workshops[z][k].id)) ??
        orderProgress(earned).next);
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
      {i === 0 && (
        <p>
          For example, typing 3 gives the page the text “3”. The plus in front
          turns it into 3 so the kitchen can count bowls.
        </p>
      )}
      <details className="lab-fold">
        <summary>Inspect the code · {s.file}</summary>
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
      </details>
      <h3>{s.question}</h3>
      <small>Choose one answer. You can try again.</small>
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
      {next && (ok || passed) && (
        <button
          className="gold follow"
          onClick={() => travel(next[0], next[1])}
        >
          Follow the order → {lands[next[0]][next[1] + 1]}
        </button>
      )}
      {!next && i >= 0 && (ok || passed) && (
        <button className="gold follow" onClick={() => travel(8, 1)}>
          Order delivered · Inspect the delivery report →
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
      <button
        className="gold"
        onClick={() => {
          const [z, k] = orderProgress(earned).next ?? stops[0];
          travel(z, k);
        }}
      >
        {orderProgress(earned).count}/{stops.length} ·{" "}
        {orderProgress(earned).next ? "Continue order 42" : "Revisit order 42"}{" "}
        →
      </button>
      <details>
        <summary>
          Nearby workshops ·{" "}
          {earned.filter((m) => m.startsWith("workshop/")).length}/36 solved
        </summary>
        <h3>{districts[zone].place} · local workshops</h3>
        <p>
          Choose a workshop to travel there and open its question. On foot, press E or tap the guide button.
        </p>
        <div className="work-stops">
          {workshops[zone].map((s, k) => (
            <button
              key={k}
              onClick={() => travel(zone, k)}
              aria-current={k === section ? "location" : undefined}
            >
              <small>
                {["West", "Centre", "East"][k]}{" "}
                {earned.includes(s.id) ? "✓" : ""}
              </small>
              <strong>{lands[zone][k + 1]}</strong>
              {s.title}
            </button>
          ))}
        </div>
      </details>
      <details>
        <summary>Explore service connections</summary>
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
      </details>
    </section>
  );
}
