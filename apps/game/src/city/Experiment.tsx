import { useState } from "react";
type Experiment = {
  ask: string;
  choices: string[];
  result: (i: number) => string;
};
const experiments: Record<string, Experiment> = {
  market: {
    ask: "Remove a bowl. How much did you save?",
    choices: ["Two bowls", "One bowl"],
    result: (i) => {
      const food = (2 - i) * 1000,
        fee = food >= 2000 ? 0 : 300;
      return (
        "Food " +
        food +
        " + fee " +
        fee +
        " = " +
        (food + fee) +
        " cents. " +
        (i
          ? "You saved 700 cents because the smaller basket lost free delivery."
          : "Delivery is free at the threshold.")
      );
    },
  },
  node: {
    ask: "What will the gateway know after 4.5 seconds?",
    choices: ["Kitchen replies at 2 s", "Kitchen replies at 6 s"],
    result: (i) =>
      i
        ? "503 · No response in time. The order may still have committed. Keep lunch-42 for the retry."
        : "200 · Receipt 42 returned before the deadline.",
  },
  python: {
    ask: "Send a quantity through the kitchen’s input check.",
    choices: ["0", "2", "9"],
    result: (i) => {
      const q = [0, 2, 9][i];
      return q >= 1 && q <= 8
        ? "Valid · Two tofu bowls cost 2000 cents. Now check the stock."
        : "422 · Only 1 to 8 portions fit a basket. Nothing was reserved.";
    },
  },
  postgres: {
    ask: "Two portions remain. Both cooks ask for two.",
    choices: ["First reservation", "Second reservation"],
    result: (i) =>
      i
        ? "UPDATE 0 · The second cook sees no stock left. No receipt for this attempt."
        : "UPDATE 1 · One dish row changed, taking stock from 2 to 0. The number after UPDATE counts rows, not portions.",
  },
  kafka: {
    ask: "Replay the same event after a lost acknowledgement.",
    choices: ["Publish once", "Publish twice", "Publish three times"],
    result: (i) => {
      const records = Array(i + 1).fill("order-42-placed");
      return (
        records.length +
        " records in the log → " +
        new Set(records).size +
        " distinct job. Every copy carries the same event ID."
      );
    },
  },
  queues: {
    ask: "Attempt 1 claimed the job at second 10. Its lease lasts 15 seconds.",
    choices: ["Second 18", "Second 26"],
    result: (i) =>
      i
        ? "Expired · Attempt 2 can claim the job. Attempt 1 must check ownership before finishing."
        : "Running · Attempt 1 still owns the job for seven seconds.",
  },
  linux: {
    ask: "The listener is bound to 127.0.0.1:3000. Where does the browser run?",
    choices: ["Same host", "Different computer"],
    result: (i) =>
      i
        ? "No route to that listener. The other computer’s loopback points to itself."
        : "The local browser can reach the listener on port 3000.",
  },
  docker: {
    ask: "You are inside the gateway container. Dial a kitchen address.",
    choices: ["localhost:8000", "kitchen:8000"],
    result: (i) =>
      i
        ? "Connected · Compose resolves kitchen to the Python service."
        : "Connection refused · The gateway is looking for port 8000 inside itself.",
  },
  analytics: {
    ask: "Add a second event for the same delivered receipt.",
    choices: ["One event", "Two events"],
    result: (i) =>
      "After the join · " +
      (i + 1) * 2000 +
      " cents. At one row per receipt · 2000 cents. " +
      (i
        ? "The extra row was a message, not a sale."
        : "The totals agree for now."),
  },
  ai: {
    ask: "Change the route distance and run the fitted line.",
    choices: ["1 km", "2.5 km", "4 km", "10 km"],
    result: (i) => {
      const distance = [1, 2.5, 4, 10][i];
      return (
        "10 + 4 × " +
        distance +
        " = " +
        (10 + 4 * distance) +
        " minutes. " +
        (distance > 4
          ? "This route is beyond every training trip. Check longer trips before promising this time."
          : "This is an estimate for one trip, not a guaranteed arrival.")
      );
    },
  },
  recovery: {
    ask: "Inspect the same receipt during an outage.",
    choices: ["Stop worker", "Restart worker"],
    result: (i) =>
      i
        ? "Job done · Order 42 accepted. Two portions were reserved once."
        : "Job pending · Order 42 placed. The broker and consumer did their part, but no worker has claimed the job.",
  },
  door: {
    ask: "Send the same pickup twice. Both messages expect accepted.",
    choices: ["First pickup", "Repeat pickup"],
    result: (i) =>
      i
        ? "409 · The receipt is already in transit. Keep its state until a real delivery arrives."
        : "200 · The receipt moved from accepted to in transit.",
  },
};
export function Experiment({ id }: { id: string }) {
  const [chosen, select] = useState(0);
  const lab = experiments[id];
  return (
    <section className="c-lab">
      <b>{lab.ask}</b>
      <div>
        {lab.choices.map((label, i) => (
          <button
            key={label}
            aria-pressed={i === chosen}
            onClick={() => select(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <output aria-live="polite">{lab.result(chosen)}</output>
    </section>
  );
}
