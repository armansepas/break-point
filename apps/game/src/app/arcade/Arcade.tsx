"use client";
import { GameTools } from "@/components/GameFrame";
import { useState } from "react";
import { Lightbulb, Package, Medal } from "lucide-react";
import { useJournal } from "@/wild/useJournal";
import { docs } from "@/lib/world";
import { beacons, routes, step, suggest, yard, type Move } from "./rules";

const book =
  docs + "/docs/Programming%20Fundamentals/Programming%20Fundamentals%20";
export function Arcade({ signal }: { signal: boolean }) {
  const levels = signal ? beacons : routes;
  const [round, go] = useState(0);
  const { save, persist, status } = useJournal("arcade", (value) => {
    const next = levels.findIndex((l) => !value.marks.includes(l.id));
    go(next < 0 ? levels.length : next);
  });
  const [won, finish] = useState("");
  const [seed, reroll] = useState(0);
  if (!save)
    return (
      <main className="wrap trial">
        {status} <a href="">Reload</a>
      </main>
    );
  const count = levels.filter((l) => save.marks.includes(l.id)).length;
  const bonus = round === levels.length;
  const medal = signal ? "Lightkeeper" : "Route master";
  function win(text: string) {
    finish(text);
    if (!bonus)
      persist({
        ...save!,
        marks: [...new Set([...save!.marks, levels[round].id])],
      });
  }
  function play(i: number) {
    finish("");
    go(i);
    reroll(seed + 1);
  }
  return (
    <main className="wrap arcade">
      <div className="eyebrow">
        <Medal size={18} />
        {count === levels.length
          ? medal
          : count +
            " / " +
            levels.length +
            " · Earn " +
            medal +
            " to unlock overtime"}
      </div>
      <h1>{bonus ? "Overtime" : "Round " + (round + 1)}</h1>
      <GameTools>
        <nav aria-label="Rounds">
          {levels.map((l, i) => (
            <button
              key={l.id}
              disabled={i > count}
              aria-current={round === i ? "step" : undefined}
              onClick={() => play(i)}
            >
              {save.marks.includes(l.id) ? "✓ " : ""}
              {i + 1}
            </button>
          ))}
          <button
            disabled={count < levels.length}
            aria-current={bonus ? "step" : undefined}
            onClick={() => play(levels.length)}
          >
            Overtime
          </button>
        </nav>
      </GameTools>
      <section key={seed + "-" + round}>
        {signal ? (
          <Signal
            lights={bonus ? 6 : beacons[round].lights}
            target={bonus ? 32 + ((seed * 13) % 31) : beacons[round].target}
            win={win}
            done={!!won}
          />
        ) : (
          <Dispatch
            target={
              bonus
                ? ["432165", "243651", "215436", "326541"][seed % 4]
                : routes[round].target
            }
            win={win}
            done={!!won}
          />
        )}
        {won && (
          <div role="status" className="payout">
            <b>✓ {won}</b>
            {count === levels.length && !bonus && (
              <p>{medal} earned · Overtime unlocked</p>
            )}
            <button
              className="gold"
              onClick={() => play(bonus ? round : round + 1)}
            >
              {bonus
                ? "Another shift"
                : round === levels.length - 1
                  ? "Play overtime"
                  : "Next round"}{" "}
              →
            </button>
          </div>
        )}
      </section>
      <footer>
        {status}{" "}
        {status.includes("retry") && (
          <button onClick={() => persist(save)}>Retry</button>
        )}{" "}
        · Progress by round
        <a href={signal ? "/arcade/dispatch" : "/arcade/beacon"}>
          Try {signal ? "Night dispatch" : "Beacon keeper"} →
        </a>
      </footer>
    </main>
  );
}
type Puzzle = { win: (message: string) => void; done: boolean };
function Signal({
  lights,
  target,
  win,
  done,
}: Puzzle & { lights: number; target: number }) {
  const [value, set] = useState(0);
  const [message, say] = useState("");
  const weights = Array.from(
    { length: lights },
    (_, i) => 2 ** (lights - i - 1),
  );
  const sum = weights.filter((w) => value & w).join(" + ") || "0";
  return (
    <>
      <h2>Send signal {target}</h2>
      <p>
        Tap lights to add their values, then press Send. A lit light is a 1. An
        unlit light is a 0.
      </p>
      <p>
        For 5, light 4 and 1. Leave 2 dark. That makes <b>101</b>.{" "}
        <a
          href={book + "Bits%20and%20Overflow#binary"}
          target="_blank"
          rel="noreferrer"
        >
          Learn binary ↗
        </a>
      </p>
      <div className="lamps">
        {weights.map((w) => (
          <button
            key={w}
            aria-label={"Light " + w}
            aria-pressed={!!(value & w)}
            disabled={done}
            onClick={() => {
              set(value ^ w);
              say("");
            }}
          >
            <Lightbulb />
            {w}
            <small>{value & w ? 1 : 0}</small>
          </button>
        ))}
      </div>
      <strong>
        {sum} = {value}
      </strong>
      {!done && (
        <div className="moves">
          <button
            className="gold"
            onClick={() =>
              value === target
                ? win(
                    value.toString(2).padStart(lights, "0") +
                      " sends " +
                      sum +
                      " = " +
                      target +
                      ".",
                  )
                : say(
                    "You sent " +
                      value +
                      ". Aim " +
                      Math.abs(value - target) +
                      (value > target ? " lower." : " higher."),
                  )
            }
          >
            Send
          </button>
          <button
            onClick={() => {
              const w = weights.find((w) => (value ^ target) & w);
              say(
                w
                  ? "Start at the largest different light. Turn " +
                      w +
                      (value & w ? " off." : " on.")
                  : "The total matches. Send it!",
              );
            }}
          >
            Hint
          </button>
        </div>
      )}
      <p role="status">{message}</p>
    </>
  );
}
function Dispatch({ target, win, done }: Puzzle & { target: string }) {
  const [history, record] = useState([yard(target)]);
  const [message, say] = useState("");
  const y = history[history.length - 1],
    next = target[y.sent.length];
  function move(action: Move) {
    const result = step(y, action, target);
    if (result === y)
      return say(
        "That sends " +
          (action === "send" ? y.queue[0] : y.stack[0]) +
          ". The next address needs " +
          next +
          ".",
      );
    record([...history, result]);
    say("");
    if (result.sent === target)
      win(
        "Delivered in " +
          history.length +
          " moves. The queue gave you the oldest parcel first. Holding parcels let you reverse their order.",
      );
  }
  return (
    <>
      <h2>Deliver {target.split("").join(" → ")}</h2>
      <p>
        Take only the leftmost parcel in either row. Send it to the next address
        or hold the front parcel on the stack.
      </p>
      <p>
        Hold A, then B. B sits on top and leaves first.{" "}
        <a href={book + "First%20Words#queue"} target="_blank" rel="noreferrer">
          Queue ↗
        </a>{" "}
        ·{" "}
        <a href={book + "First%20Words#stack"} target="_blank" rel="noreferrer">
          Stack ↗
        </a>
      </p>
      {[
        ["Queue", y.queue],
        ["Stack", y.stack],
        ["Sent", y.sent],
      ].map(([label, row]) => (
        <div className="parcels" key={label}>
          {label}
          {row ? row.split("").map((n) => <b key={n}>{n}</b>) : " —"}
        </div>
      ))}
      {!done && (
        <>
          <strong>
            <Package size={18} /> Next address · {next}
          </strong>
          <div className="moves">
            <button disabled={!y.queue} onClick={() => move("send")}>
              Send front
            </button>
            <button disabled={!y.queue} onClick={() => move("hold")}>
              Hold front
            </button>
            <button disabled={!y.stack} onClick={() => move("pop")}>
              Send top
            </button>
            <button
              disabled={history.length === 1}
              onClick={() => {
                record(history.slice(0, -1));
                say("");
              }}
            >
              Undo
            </button>
            <button
              onClick={() =>
                say(
                  {
                    send: "The next parcel is first in line. Send front.",
                    hold: "Hold the front parcel to uncover the one behind it.",
                    pop: "The last parcel you held is ready. Send top.",
                    undo: "The parcel is buried under another one. Undo until it is free.",
                  }[suggest(y, target)],
                )
              }
            >
              Hint
            </button>
          </div>
        </>
      )}
      <p role="status">{message}</p>
    </>
  );
}
