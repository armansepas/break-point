"use client";
import { useState, useRef, useEffect } from "react";
import { solutions } from "./solutions";
import { repairFeedback } from "./repair";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  Check,
  RotateCcw,
  BookOpen,
  Play,
  Lightbulb,
} from "lucide-react";
import type { Puzzle, Language } from "./campaigns";
const Editor = dynamic(() => import("./Editor"), {
  ssr: false,
  loading: () => <p>Opening editor…</p>,
});
type Result = { actual?: unknown; error?: string };
export function Challenge({
  context,
  task,
  language,
  lesson,
  win,
  leave,
}: {
  context?: string;
  task: Puzzle;
  language: Language;
  lesson: string;
  win: () => void;
  leave: () => void;
}) {
  const [fragments] = useState(() => {
    if (task.kind !== "order") return [];
    const indices = task.lines.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    if (indices.every((n, i) => n === i)) indices.reverse();
    return indices;
  });
  const starter =
    task.kind === "code"
      ? task.starter
      : task.kind === "repair"
        ? task.snippet
        : "";
  const [draft, edit] = useState(starter);
  const [lines, arrange] = useState<number[]>([]),
    [showHint, hint] = useState(false);
  const [notice, say] = useState(""),
    [passed, pass] = useState(false),
    [busy, wait] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const cancel = useRef(() => {});
  useEffect(() => () => cancel.current(), []);
  function grade(ok: boolean, reason = "") {
    pass(ok);
    if (!ok) hint(true);
    say(
      ok
        ? task.kind === "code"
          ? "All tests passed. Charge your blade for double damage and restore two hearts."
          : context
            ? "Station secured. Recover one heart and charge three double strikes."
            : "Seal broken. Recover one heart."
        : task.kind === "code"
          ? "Compare the first failing test with the expected result."
          : reason ||
            "Try again using the clue below. You can also open the worked answer.",
    );
  }
  function run() {
    if (task.kind !== "code" || busy) return;
    if (draft.length > 16000) {
      say("Keep your solution under 16,000 characters.");
      return;
    }
    wait(true);
    say("Loading the local runtime…");
    setResults([]);
    const worker = new Worker("/practice-runtime/" + language + ".js", {
      type: "module",
    });
    const rows: Result[] = [];
    let timer = setTimeout(
      () => stop("Runtime download timed out. Try again."),
      45000,
    );
    function stop(error?: string) {
      clearTimeout(timer);
      worker.terminate();
      wait(false);
      if (error) say(error);
    }
    cancel.current = () => {
      clearTimeout(timer);
      worker.terminate();
    };
    worker.onerror = () =>
      stop("Could not start the interpreter. Check your connection and retry.");
    worker.onmessage = ({ data }) => {
      if (data.ready) {
        worker.postMessage({
          source: draft,
          inputs: task.cases.map(([input]) => input),
        });
        clearTimeout(timer);
        timer = setTimeout(
          () => stop("Time limit reached. Check your loops and try again."),
          6000,
        );
        say("Running tests…");
        return;
      }
      rows.push(data);
      setResults([...rows]);
      if (rows.length === task.cases.length) {
        stop();
        grade(
          rows.every(
            (r, i) =>
              !r.error &&
              JSON.stringify(r.actual) === JSON.stringify(task.cases[i][1]),
          ),
        );
      }
    };
  }
  const check = () => {
    if (task.kind === "order")
      grade(
        lines.length === task.lines.length && lines.every((n, i) => n === i),
      );
    else if (task.kind === "repair") {
      const reason = repairFeedback(task, language, draft);
      grade(!reason, reason);
    } else if (task.kind === "trace")
      grade(
        language === "sql"
          ? draft.trim().toLowerCase() === task.answer.toLowerCase()
          : draft.trim() === task.answer,
      );
  };
  const [goal, example] = task.prompt.split("\n");
  const instructions = {
    repair:
      "Replace each ___ in the editor. You can also clear the editor and type just the missing part.",
    trace: "Enter just the result, without quotes or extra words.",
    choose: "Pick one answer. You can try another if you miss.",
    order: "Tap the pieces in order. Tap a placed piece to remove it.",
    code:
      language === "sql"
        ? "Write one SQLite SELECT or WITH query. Each test starts with a fresh table. Match the columns and row order shown below."
        : "Complete solve(values). Return the result instead of printing it. Run the tests below to compare your result with each example.",
  };
  return (
    <section
      className="seal"
      role="dialog"
      aria-modal="true"
      aria-label="Monster challenge"
    >
      <div className="wildrow">
        <small>
          {context || language} ·{" "}
          {task.kind === "code" ? "Coding trial" : task.kind}
        </small>
        <button onClick={leave} disabled={passed}>
          Retreat
        </button>
      </div>
      <h2>{goal}</h2>
      {example && <pre>{example}</pre>}
      <p>{instructions[task.kind]}</p>
      {task.kind === "trace" && <pre>{task.snippet}</pre>}
      {task.id === "zero" && <Lantern />}
      {(task.kind === "repair" || task.kind === "code") && (
        <>
          <Editor
            language={language}
            value={draft}
            locked={busy || passed}
            change={(s) => {
              if (!busy && !passed) {
                edit(s);
                setResults([]);
                say("");
              }
            }}
          />
          <div className="wildrow">
            <button
              className="gold"
              disabled={busy || passed || !draft.trim()}
              onClick={task.kind === "code" ? run : check}
            >
              <Play size={15} />
              {task.kind === "repair"
                ? "Check answer"
                : busy
                  ? "Running…"
                  : "Run tests"}
            </button>
            <button
              disabled={busy || passed}
              onClick={() => {
                edit(starter);
                setResults([]);
                say("");
              }}
            >
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </>
      )}
      {task.kind === "code" ? (
        <>
          <div className="testcases">
            {task.cases.map(([input, expected], i) => {
              const result = results[i];
              const ok =
                result &&
                !result.error &&
                JSON.stringify(result.actual) === JSON.stringify(expected);
              return (
                <details key={i} open={(!!result && !ok) || i === 0}>
                  <summary>
                    {result ? (ok ? "✓ Passed" : "✕ Failed") : "Test"} {i + 1}
                  </summary>
                  <pre>
                    {language === "sql"
                      ? String(input)
                      : "solve(" + JSON.stringify(input) + ")"}
                    {"\n"}Expected {JSON.stringify(expected)}
                    {result
                      ? "\n" +
                        (result.error ||
                          "Received " + JSON.stringify(result.actual))
                      : ""}
                  </pre>
                </details>
              );
            })}
          </div>
        </>
      ) : task.kind === "choose" ? (
        <div className="pick">
          {task.choices.map((c) => (
            <button
              key={c}
              disabled={passed}
              onClick={() => grade(c === task.answer)}
            >
              {c}
            </button>
          ))}
        </div>
      ) : task.kind === "order" ? (
        <>
          <div className="pick">
            {lines.map((i, n) => (
              <button
                key={i}
                disabled={passed}
                onClick={() => arrange(lines.filter((x) => x !== i))}
              >
                {n + 1}　{task.lines[i]}
              </button>
            ))}
          </div>

          <div className="pick">
            {fragments
              .filter((i) => !lines.includes(i))
              .map((i) => (
                <button key={i} onClick={() => arrange([...lines, i])}>
                  {task.lines[i]}
                </button>
              ))}
          </div>
          {!passed && (
            <button
              className="gold"
              disabled={lines.length !== task.lines.length}
              onClick={check}
            >
              Check order
            </button>
          )}
        </>
      ) : (
        task.kind === "trace" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
          >
            <textarea
              rows={2}
              aria-label="Your answer"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="Result"
              value={draft}
              disabled={passed}
              onChange={(e) => {
                edit(e.target.value);
                say("");
              }}
            />
            {!passed && (
              <button className="gold" disabled={!draft.trim()}>
                Check answer
              </button>
            )}
          </form>
        )
      )}
      <p role="status" className={passed ? "success" : ""}>
        {notice}
      </p>
      {passed ? (
        <button className="gold" onClick={win}>
          <Check size={16} />
          Claim victory
          <ArrowRight size={16} />
        </button>
      ) : (
        <div className="wildrow">
          <button onClick={() => hint(!showHint)}>
            <Lightbulb size={16} />
            {showHint ? "Hide hint" : "Hint"}
          </button>
          <a href={lesson} target="_blank" rel="noreferrer">
            <BookOpen size={16} /> See a worked example ↗
          </a>
        </div>
      )}
      {showHint && !passed && (
        <p>
          <strong>Hint</strong> · {task.hint}
        </p>
      )}
      {passed ? (
        <div>
          <strong>Why it works</strong>
          <p>{task.explanation}</p>
          <a href={lesson} target="_blank" rel="noreferrer">
            See a worked example ↗
          </a>
        </div>
      ) : (
        <details>
          <summary>Show worked answer</summary>
          {task.kind === "code" && <pre>{solutions[task.id]}</pre>}
          {task.kind === "order" && <pre>{task.lines.join("\n")}</pre>}
          {"answer" in task && (
            <pre>
              {task.kind === "repair"
                ? task.snippet.replaceAll("___", task.answer)
                : task.answer}
            </pre>
          )}
          <p>{task.explanation}</p>
        </details>
      )}
    </section>
  );
}

function Lantern() {
  const inputs = [0, null, undefined, 3];
  const [index, select] = useState(0);
  const value = inputs[index];
  return (
    <div className="lantern">
      <p>
        <code>const charges = 0</code> gives the name <b>charges</b> to the
        number zero. <code>console.log(…)</code> prints the result inside the
        parentheses. The words after <code>//</code> are notes for you. They
        don’t run.
      </p>
      <b>Try a reading</b>
      <div className="pick">
        {inputs.map((v, i) => (
          <button key={i} aria-pressed={index === i} onClick={() => select(i)}>
            {String(v)}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p>
          <code>{String(value)} || 5</code> prints <b>{value || 5}</b>.{" "}
          {value === 0
            ? "The two bars ask whether the left side counts as true. Zero counts as false, so the bars take 5. That gives an empty lantern five free charges."
            : value === 3
              ? "Three counts as true, so the bars keep it."
              : "There’s no reading, so the bars take 5."}
        </p>
        <p>
          We want <b>{value ?? 5}</b>.{" "}
          {value == null
            ? "Both null and undefined mean we have no number here. Only then should we take the spare value, 5."
            : "We have a number. Keep it, even when it’s zero."}
        </p>
      </div>
    </div>
  );
}
