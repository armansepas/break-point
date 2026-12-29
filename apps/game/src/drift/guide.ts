import { islands } from "./islands.ts";
import { hunts, parts, seal } from "./hunts.ts";
export const scrolls = [
  {
    title: "Fire at real targets",
    intro:
      "Nautilus has an armored shell. Volley can pierce it by firing several shots at once. First, learn to ignore the decoys.",
    readings: ["2", "0", "3"],
    trace: [
      "Keep 2. It’s above zero, so put it in the empty list.",
      "Skip 0. It’s a decoy, so the list stays the same.",
      "Keep 3. You now have both real targets.",
    ],
    output: ["[2]", "[2]", "[2, 3]"],
    rule: "A loop checks each number in turn. Keep only numbers above zero.",
    task: "Double the numbers you kept. The readings [2, 0, 3] should give you [4, 6].",
    hint: "Use n > 0 to check the target. Multiply n by 2 before adding it to shots.",
  },
  {
    title: "Find the nearest enemy",
    intro:
      "Briar can dodge a normal shot. Seeker follows the closest real target, even after it moves.",
    readings: ["6", "−1", "2", "4"],
    trace: [
      "Start with 6. It’s the first real target, so remember it.",
      "Ignore −1. A negative distance is a false signal.",
      "Replace 6 with 2. This enemy is closer.",
      "Keep 2. The last enemy is farther away.",
    ],
    output: ["6", "6", "2", "2"],
    rule: "Ignore negative distances. Keep the smallest distance you’ve seen. Zero means the enemy is right beside you.",
    task: "Return the closest distance in a list, like [2]. If every signal is false, return an empty list, [].",
    hint: "Compare d with best. When d is smaller, save d. At the end, put best in the list.",
  },
  {
    title: "Remove repeated signals",
    intro:
      "Vesper heals from echoes. Prism stops the healing by firing each signal only once.",
    readings: ["3", "2", "3", "2"],
    trace: [
      "Record 3. You haven’t fired this signal yet.",
      "Record 2. It’s a new signal.",
      "Skip 3. It’s already in your record.",
      "Skip 2 as well. Both echoes are gone.",
    ],
    output: ["[3]", "[3, 2]", "[3, 2]", "[3, 2]"],
    rule: "A Set is a checklist. Check it before each shot, then record the signal so you can recognize an echo.",
    task: "Keep each positive number once, in the order it first appeared. Skip zero and negative numbers.",
    hint: "Use n in both blanks. The first records it in seen. The second adds it to shots.",
  },
  {
    title: "Restore missing charges",
    intro:
      "Meridian charges a heavy attack. Rewind cancels it by restoring missing charges and firing the newest one first.",
    readings: ["0", "null", "2"],
    trace: [
      "Keep 0. The battery is empty, but the reading exists.",
      "Use 4 for this missing reading. The example uses 4 as its backup value.",
      "Keep 2. Now you have all three readings.",
    ],
    output: ["[0]", "[0, 4]", "[0, 4, 2]"],
    rule: "The symbol ?? supplies a backup only when a value is missing. A recorded zero stays zero.",
    task: "Use 3 as the backup this time, then reverse the list. [0, null, 2] should become [2, 3, 0].",
    hint: "Fill the first blank with 3. Use reverse as the method name after shots.",
  },
  ...islands.map(({ title, intro, rule, task, hint, steps }) => ({
    title,
    intro,
    rule,
    task,
    hint,
    readings: steps.map(([n]) => String(n)),
    output: steps.map(([, out]) => out),
    trace: steps.map(([, , text]) => text),
  })),
];
export function route(slot: number, earned: string[], near: boolean) {
  const h = hunts[slot],
    has = (k: string) => earned.includes(seal(h, k));
  const needed = h.id === "briar" ? 2 : 1;
  const collected = parts.filter(has).length;
  const scout = parts.findIndex((k) => !has(k));
  const prior = hunts
    .slice(0, 3)
    .findIndex((i) => !earned.includes(seal(i, "relic")));
  const next = !has("scroll")
    ? "scroll"
    : has("relic")
      ? "won"
      : slot === 3 && prior >= 0
        ? "relic"
        : !near
          ? "travel"
          : collected < needed
            ? "scout"
            : slot === 2 &&
                !earned.some(
                  (m) => m.startsWith("drift/") && m.endsWith("/cache"),
                )
              ? "amber"
              : "battle";
  return { next, needed, collected, scout, prior } as const;
}
