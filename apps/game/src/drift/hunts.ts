import { islands, type Lesson } from "./islands.ts";
import type { Core } from "./drone";
type Reading = (number | null)[];
type Riddle = [string, string[], number, string];
export type Hunt = {
  region?: Lesson;
  id: string;
  island: string;
  name: string;
  weapon: string;
  lesson: string;
  scroll: string;
  example: string;
  contract: string;
  starter: string;
  cases: [Reading, number[]][];
  scouts: Riddle[];
  finale: Riddle;
  relic: string;
};
export const hunts: Hunt[] = [
  {
    id: "nautilus",
    island: "port",
    name: "Nautilus, the Drowned Bell",
    weapon: "Volley",
    lesson: "array-method-selection",
    relic: "Bell clapper",
    scroll:
      "A for…of loop takes one reading at a time. With [2, 0, 3], n is first 2, then 0, then 3. The test n > 0 skips the silent bell. push adds a shot to the end of the list. Return after the loop so every bell gets a turn.",
    example:
      "const hits = [];\nfor (const n of [2, 0, 3]) {\n  if (n > 0) hits.push(n);\n}\n// hits is [2, 3]",
    contract:
      "Return one shot per positive reading, in order. Double each shot. Zero and negative readings are decoys. Two or more shots pierce armor.",
    starter:
      "  const shots = [];\n  for (const n of values) {\n    if (___) shots.push(___);\n  }\n  return shots;",
    cases: [
      [[], []],
      [[0, -1], []],
      [
        [2, 0, 3],
        [4, 6],
      ],
      [
        [1, 1, -2, 4],
        [2, 2, 8],
      ],
    ],
    scouts: [
      [
        "How many times does the loop visit [4, 0, 2]?",
        ["2", "3", "6"],
        1,
        "All three readings enter the loop. The test happens inside it.",
      ],
      [
        "Which test skips zero and negative readings?",
        ["n > 0", "n >= 0", "n < 0"],
        0,
        "Zero is equal to zero, never greater.",
      ],
      [
        "Starting with [], what does the list hold after push(3) twice?",
        ["[6]", "[3]", "[3, 3]"],
        2,
        "Each push appends a new element, even when it repeats.",
      ],
    ],
    finale: [
      "The bell reads [0, 3, -1, 3, 1]. Start total at 0. For each positive n, add n * 2 and stop as soon as total reaches 10 or more. Which total escapes?",
      ["10", "12", "14"],
      1,
      "The first 3 brings the total to 6. The second takes it to 12. The stop test runs after the addition, before the last 1.",
    ],
  },
  {
    id: "briar",
    island: "wild",
    name: "Briar, the False Trail",
    weapon: "Seeker",
    lesson: "array-method-selection",
    relic: "Glass antler",
    scroll:
      "Track one target through a crowd. A negative distance is a false echo. Use null for “no target yet”. At [6, -1, 2, 4], save 6, ignore −1, replace 6 with 2 and keep 2. Zero is a real point-blank target.",
    example:
      "let best = null;\nfor (const d of [6, -1, 2, 4]) {\n  if (d < 0) continue;\n  if (best === null || d < best) best = d;\n}\n// best is 2",
    contract:
      "Return the nearest nonnegative distance inside a one-item list. Return [] if no target exists. A lock follows even a dodging enemy.",
    starter:
      "  let best = null;\n  for (const d of values) {\n    if (d < 0) continue;\n    if (best === null || ___) best = d;\n  }\n  return best === null ? [] : [___];",
    cases: [
      [[], []],
      [[-2, -1], []],
      [[4, 0, 1], [0]],
      [[5, -2, 3, 3], [3]],
    ],
    scouts: [
      [
        "Which target is closest in [4, -2, 1]?",
        ["-2", "1", "4"],
        1,
        "A negative reading is a decoy. The smallest valid distance is 1.",
      ],
      [
        "What does continue do inside this loop?",
        ["Skip this reading", "End the function", "Return the reading"],
        0,
        "It skips the rest of this iteration and tries the next reading.",
      ],
      [
        "What should the tracker return for [-2, 0]?",
        ["[]", "[-2]", "[0]"],
        2,
        "Zero means direct contact. Only negative readings are false.",
      ],
    ],
    finale: [
      "A faulty tracker updates when !best || d < best. With best initially null and readings [4, 0, 3, 2], what distance survives?",
      ["0", "2", "3"],
      1,
      "It finds 0, then !0 is true, so 3 overwrites it. The final 2 beats 3. Test best === null to keep zero.",
    ],
  },
  {
    id: "vesper",
    island: "forge",
    name: "Vesper, the Echo Smith",
    weapon: "Prism",
    lesson: "collections-and-immutability",
    relic: "Echo shard",
    scroll:
      "A Set remembers distinct readings. Check has before add. When the same pulse returns, skip it. On [3, 2, 3, 2], the first 3 and 2 get through. Their echoes cannot feed the smith.",
    example:
      "const seen = new Set();\nfor (const n of [3, 2, 3, 2]) {\n  seen.add(n);\n}\n// seen.size is 2",
    contract:
      "Return each distinct positive pulse once, in first-seen order. Skip nonpositive values. Prism stops a siphon.",
    starter:
      "  const seen = new Set();\n  const shots = [];\n  for (const n of values) {\n    if (n <= 0 || seen.has(n)) continue;\n    seen.add(___);\n    shots.push(___);\n  }\n  return shots;",
    cases: [
      [[], []],
      [[-1, 0], []],
      [
        [3, 1, 3, 2],
        [3, 1, 2],
      ],
      [[2, 2, 2], [2]],
    ],
    scouts: [
      [
        "How many distinct pulses are in [2, 2, 5]?",
        ["3", "2", "1"],
        1,
        "Only 2 and 5 are distinct.",
      ],
      [
        "Which method checks membership without changing a Set?",
        ["has", "add", "delete"],
        0,
        "has checks for an existing value.",
      ],
      [
        "After recording 7 twice, what is seen.size?",
        ["7", "2", "1"],
        2,
        "The second 7 already belongs to the Set.",
      ],
    ],
    finale: [
      "Start with an empty Set. Each pulse toggles membership. Delete it if present, otherwise add it. After [2, 3, 2, 5, 2, 3], which values remain in insertion order?",
      ["[2, 5]", "[3, 5]", "[5, 2]"],
      2,
      "Remove the first 2, add 5, then add 2 at the end. Removing 3 leaves 5 followed by 2.",
    ],
  },
  {
    id: "meridian",
    island: "heart",
    name: "Meridian, the Missing Minute",
    weapon: "Rewind",
    lesson: "operators-and-destructuring",
    relic: "Thirteenth hour",
    scroll:
      "A missing reading and an empty battery are different events. The left side of ?? survives unless it is null or undefined. With [0, null, 2], a fallback of 4 gives [0, 4, 2]. The || operator would refill the zero as well.",
    example:
      "const pulses = [0, null, 2];\nconst fixed = pulses.map(n => n ?? 4);\n// fixed is [0, 4, 2]",
    contract:
      "Replace every null with 3. Keep zero. Return all charges in reverse order, newest first. Rewind cancels charged blows.",
    starter:
      "  const shots = [];\n  for (const n of values) {\n    shots.push(n ?? ___);\n  }\n  return shots.___();",
    cases: [
      [[], []],
      [[0], [0]],
      [
        [null, 0, 2],
        [2, 0, 3],
      ],
      [
        [4, null, null, 1],
        [1, 3, 3, 4],
      ],
    ],
    scouts: [
      [
        "What is 0 ?? 5?",
        ["0", "5", "null"],
        0,
        "Zero is present, so it survives.",
      ],
      [
        "What is null ?? 3?",
        ["null", "0", "3"],
        2,
        "The missing charge uses the fallback.",
      ],
      [
        "Reverse [0, 3, 2]. Which charge fires first?",
        ["0", "2", "3"],
        1,
        "Reversing brings the last charge to the front.",
      ],
    ],
    finale: [
      "Read [null, 0, 2, null] newest first. Replace missing values with 3. Fire until you hit a zero, then stop. How much damage lands?",
      ["8", "3", "5"],
      2,
      "The reversed sequence becomes [3, 2, 0, 3]. Deal 3 + 2, then stop before the final 3.",
    ],
  },
  ...islands.map((region) => ({
    id: region.id,
    island: region.island,
    name: region.name,
    weapon: region.weapon,
    relic: region.relic,
    scroll: region.rule,
    contract: region.task,
    example: region.example,
    starter: region.starter,
    lesson: region.lesson,
    cases: region.cases,
    scouts: region.scouts,
    finale: region.finale,
    region,
  })),
];
export const seal = (h: Hunt, key: string) => "hunt/" + h.id + "/" + key;
export const parts = ["spring", "lens", "coil"];
export const huntMarks = hunts.flatMap((h) =>
  ["scroll", "weapon", "relic", ...parts].map((k) => seal(h, k)),
);
export function locks(h: Hunt, earned: string[]) {
  const has = (k: string) => earned.includes(seal(h, k));
  const n = parts.filter(has).length;
  const missing: string[] = [];
  if (!has("scroll")) missing.push("Read the scroll");
  const required = h.id === "briar" ? 2 : 1;
  if (n < required)
    missing.push(
      "Recover " +
        required +
        " local part" +
        (required > 1 ? "s" : "") +
        " from scouts",
    );
  if (
    h.id === "vesper" &&
    !earned.some((m) => m.startsWith("drift/") && m.endsWith("/cache"))
  )
    missing.push("Collect amber on any island");
  if (h.id === "meridian")
    for (const prior of hunts.slice(0, 3))
      if (!earned.includes(seal(prior, "relic")))
        missing.push("Win the " + prior.relic);
  return missing;
}
export type Weapon = { source: string; label: string };
export type Arena = {
  resisted: number;
  hp: number;
  life: number;
  max: number;
  turn: number;
  last: number;
  before: number;
  boost: number;
  log: string;
};
export function start(h: Hunt, earned: string[]): Arena {
  const max = h.region?.life ?? 30 + hunts.indexOf(h) * 9;
  return {
    resisted: -1,
    hp: 24,
    life: max,
    max,
    turn: 0,
    last: -1,
    before: -1,
    boost: parts.filter((k) => earned.includes(seal(h, k))).length,
    log: "Read the guard before committing your shot.",
  };
}
export const defenses = [
  "Exposed · double damage",
  "Parry · reflects a direct attack. Feint first.",
  "Armor · halves damage. Volley pierces.",
  "Sidestep · dodges shots. Seeker tracks.",
  "Siphon · heals on impact. Prism disrupts.",
  "Charged blow · guard or use Rewind.",
];
export function defense(core: Core, h: Hunt, b: Arena) {
  return core.stance(
    h.region?.stance ?? hunts.indexOf(h),
    b.turn,
    b.last,
    b.before,
    b.life,
    b.hp,
  );
}
export function scan(b: Arena, slot: number): Reading {
  const n = (b.turn % 4) + 1;
  switch (hunts[slot].id) {
    case "silk":
      return [n, -2, 2];
    case "mneme":
      return [1, 3, 2, n];
    case "warden":
      return [3, n, 2, 1];
    case "sluice":
      return [n, 2, n, 2];
    case "fossil":
      return [n, 1, 3];
    case "winch":
      return [3, n, 2];
    case "surge":
      return [n, 3, 1];
    case "folio":
      return [0, n, 1];
    case "glyph":
      return n % 2 ? [1, -1] : [1, 1, -1, -1];
    case "indexer":
      return [1, 2, 3, 3 + n];
    case "carbon":
      return [-1, n, 0];
    case "halo":
      return [null, 0, n];
  }
  return [
    [2, n, 0, -1, 2],
    [n + 3, -1, n, 6],
    [n, 3, n, 1],
    [0, null, n, 2],
  ][slot];
}
export function expected(slot: number, values: Reading) {
  const v = values.filter((n): n is number => n !== null && n >= 0);
  const numbers = values.filter((x): x is number => x !== null);
  switch (hunts[slot].id) {
    case "silk": {
      let count = 0;
      return numbers.map((n) => (count = Math.max(0, count + n)));
    }
    case "mneme":
      return numbers.filter((n) => n < 3);
    case "warden":
      return numbers.filter((n) => n === 1 || n === 3);
    case "sluice":
      return numbers.filter((n, i) => numbers.indexOf(n) !== i);
    case "fossil":
      return numbers.length && numbers.every((n) => n >= 0)
        ? [numbers.reduce((a, b) => a + b, 0)]
        : [];
    case "winch":
      return numbers.reverse().slice(0, 2);
    case "surge":
      return numbers.slice(0, 2);
    case "folio":
      return numbers.filter((n) => n !== 0).map((n) => n + 1);
    case "glyph": {
      let depth = 0;
      for (const n of numbers) {
        depth += n;
        if (depth < 0) return [];
      }
      return depth === 0 ? [1] : [];
    }
    case "indexer":
      return numbers.filter((n) => n > 2).slice(0, 2);
    case "carbon":
      return numbers.length ? [Math.max(...numbers)] : [];
    case "halo":
      return values.map((n) => n ?? 2);
  }
  switch (slot) {
    case 0:
      return v.filter((x) => x > 0).map((x) => x * 2);
    case 1:
      return v.length ? [Math.min(...v)] : [];
    case 2:
      return [...new Set(v.filter((x) => x > 0))];
    case 3:
      return values.map((x) => x ?? 3).reverse();
    default:
      throw Error("Unknown weapon");
  }
}
export type Style = "burst" | "ward" | "drain";
export type Shot = { slot: number; hits: number[]; style: Style };
export function readsFeint(b: Arena) {
  return b.before === 0 || b.last === 0;
}
export function strike(
  core: Core,
  h: Hunt,
  b: Arena,
  move: "guard" | "feint" | "bolt" | Shot,
): Arena {
  if (b.hp <= 0 || b.life <= 0) return b;
  const mode = defense(core, h, b),
    weapon = typeof move === "object" ? move : null;
  const id = weapon
    ? weapon.slot + 3
    : move === "guard"
      ? 1
      : move === "feint"
        ? 0
        : 2;
  let resisted = b.resisted;
  let damage = 0,
    retaliation = mode === 5 ? 10 : 3,
    heal = 0,
    boost = b.boost,
    detail = "";
  if (move === "guard") {
    retaliation = 0;
    boost = Math.min(4, boost + 1);
    detail = "Guarded. One spark stored.";
  } else if (move === "feint") {
    if (readsFeint(b)) {
      retaliation = 6;
      detail = "Feint read. The boss counters instead of opening.";
    } else {
      retaliation = 1;
      detail = "Guard baited. The next hit deals double.";
    }
  } else {
    damage = weapon
      ? weapon.slot === 1
        ? 14 - weapon.hits[0]
        : 4 + weapon.hits.reduce((a, v) => a + v, 0)
      : 5;
    if (weapon?.style === "burst") damage += 3;
    if (weapon?.style === "ward") retaliation = Math.max(0, retaliation - 3);
    damage += boost * 2;
    boost = 0;
    if (mode === 0) damage *= 2;
    if (mode === 1) {
      damage = 0;
      retaliation += 3;
      detail = "Parried!";
    }
    const counter = weapon
      ? (hunts[weapon.slot].region?.counter ?? weapon.slot)
      : -1;
    if (weapon && weapon.slot === hunts.indexOf(h) && h.region && mode !== 1)
      damage += 4;
    if (mode === 2 && counter !== 0) damage = Math.floor(damage / 2);
    if (mode === 3 && counter !== 1) {
      damage = 0;
      detail = "Dodged!";
    }
    if (mode === 4 && counter !== 2) {
      damage = -4;
      detail = "Siphoned!";
    }
    if (mode === 5 && counter === 3) retaliation = 0;
    if (damage > 0 && weapon?.slot === resisted) {
      damage = Math.floor(damage / 3);
      detail = "The boss recognizes your weapon. Only a third gets through.";
    }
    const half = Math.floor(b.max / 2);
    if (
      h.id !== "nautilus" &&
      b.life > half &&
      b.life - damage <= half &&
      resisted === -1
    ) {
      damage = b.life - half;
      resisted = weapon?.slot ?? -2;
      detail = weapon
        ? "Second phase. The boss learned " + hunts[weapon.slot].weapon + "."
        : "Second phase. The shell broke.";
    }
    if (damage > 0 && weapon?.style === "drain") heal = 2;
  }
  const life = Math.max(0, Math.min(b.max, b.life - damage));
  if (!life) retaliation = 0;
  return {
    ...b,
    resisted,
    life,
    hp: Math.max(0, Math.min(24, b.hp - retaliation + heal)),
    boost,
    turn: b.turn + 1,
    before: b.last,
    last: move === "feint" && readsFeint(b) ? -2 : id,
    log: [
      detail,
      damage > 0 ? damage + " damage." : "",
      heal ? "Recovered 2." : "",
      retaliation ? "Took " + retaliation + "." : "",
    ].join(" "),
  };
}
