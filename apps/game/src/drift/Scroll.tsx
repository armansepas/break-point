import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { scrolls } from "./guide";
import { hunts } from "./hunts";

export function Scroll({
  slot,
  lesson,
  collected,
  onContinue,
  onBack,
}: {
  slot: number;
  lesson: ReactNode;
  collected: boolean;
  onContinue: () => void;
  onBack: () => void;
}) {
  const [index, step] = useState(0);
  const entry = scrolls[slot],
    h = hunts[slot],
    last = index === entry.trace.length - 1;
  return (
    <>
      <h2>{entry.title}</h2>
      <p>{entry.intro}</p>

      <p>{entry.rule}</p>
      <figure className="dl-trace">
        <figcaption>
          Reading {index + 1} of {entry.readings.length}
        </figcaption>
        <div className="trace-run">
          {entry.readings.map((v, i) => (
            <button
              key={i}
              aria-label={"Reading " + (i + 1) + ", " + v}
              aria-pressed={index === i}
              onClick={() => step(i)}
            >
              {v}
            </button>
          ))}
          <ArrowRight />
          <output aria-label="Result so far">{entry.output[index]}</output>
        </div>
        <p aria-live="polite">{entry.trace[index]}</p>
        <div className="dl-row">
          <button disabled={index === 0} onClick={() => step(index - 1)}>
            <ArrowLeft />
            Previous
          </button>
          <button onClick={() => step(last ? 0 : index + 1)}>
            {last ? "Replay" : "Next reading"}
            <ArrowRight />
          </button>
        </div>
      </figure>
      <h3>Build {h.weapon}</h3>
      <p>{entry.task}</p>
      <div className="dl-actions">
        <button className="sun" onClick={onContinue}>
          {collected ? "Open weapon editor" : "Collect scroll and open editor"}
          <ArrowRight />
        </button>
        <button onClick={onBack}>
          {collected ? "Back to hunt" : "Collect for later"}
        </button>
      </div>
      <details>
        <summary>See the JavaScript</summary>
        <pre>{h.example}</pre>
      </details>
      {lesson}
    </>
  );
}
