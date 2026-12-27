export const beacons = [
  { id: "signal/dusk", target: 6, lights: 3 },
  { id: "signal/fog", target: 9, lights: 4 },
  { id: "signal/moon", target: 13, lights: 4 },
  { id: "signal/dawn", target: 23, lights: 5 },
];
export const routes = [
  { id: "dispatch/docks", target: "213" },
  { id: "dispatch/bridge", target: "3214" },
  { id: "dispatch/hill", target: "24315" },
  { id: "dispatch/gate", target: "325461" },
];
export const arcadeMarks = [...routes, ...beacons].map((level) => level.id);

export type Yard = { queue: string; stack: string; sent: string };
export type Move = "hold" | "send" | "pop";
export function yard(target: string): Yard {
  return { queue: [...target].sort().join(""), stack: "", sent: "" };
}
export function step(y: Yard, move: Move, target: string): Yard {
  const { queue, stack, sent } = y;
  if (move === "hold")
    return queue ? { queue: queue.slice(1), stack: queue[0] + stack, sent } : y;
  const parcel = move === "send" ? queue[0] : stack[0];
  if (!parcel || parcel !== target[sent.length]) return y;
  return {
    queue: move === "send" ? queue.slice(1) : queue,
    stack: move === "pop" ? stack.slice(1) : stack,
    sent: sent + parcel,
  };
}
export function suggest(y: Yard, target: string) {
  const next = target[y.sent.length];
  if (next === y.stack[0]) return "pop";
  if (next === y.queue[0]) return "send";
  return y.queue.includes(next) ? "hold" : "undo";
}
