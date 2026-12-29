export type Language = "javascript" | "python" | "sql";
export type Zone = "harvest" | "mosaic" | "forge" | "relay";
export const zones = {
  harvest: [
    "Orchard Isle",
    "Harvest carrots by sending Pip a list of tile numbers. Each number is a stop, in order.",
  ],
  mosaic: [
    "Glass Reef",
    "Light the marked pattern. Number tiles from 0 across each row, starting in the far corner. Visit them in increasing order.",
  ],
  forge: [
    "Copper Works",
    "Build a tool that turns readings into numbers. Pip builds one column per result, from tile 0 onward. Save working tools to try on your own data.",
  ],
  relay: [
    "Signal Ridge",
    "Route Pip to towers. Each row in towers holds (id, power, sector). Return only the id column, one stop per row.",
  ],
} as const;
export type Trial = {
  input: number[] | number | string;
  label: string;
  want: number[];
  sites: number[];
};
export type Mission = {
  id: string;
  zone: Zone;
  name: string;
  goal: string;
  lesson: string;
  hint: string;
  cases: Trial[];
  answer: Partial<Record<Language, string>>;
  prerequisite?: string;
};
export const missions: Mission[] = [];
// Published prerequisites stay fixed even if the picker is reordered.
const routes = {
  harvest:
    "basket gate even crate tail reverse stride belt west ends rotate night".split(
      " ",
    ),
  mosaic:
    "stripe mast slope back stairs tiles cross xray frame pool corners diamond".split(
      " ",
    ),
  forge:
    "boost limit drain meter peak alarm rank unique delta prefix pairs histogram".split(
      " ",
    ),
  relay:
    "scan blackout high sector band priority backup runner mean lead crowd summit".split(
      " ",
    ),
};
function add(m: Mission) {
  const chain = routes[m.zone];
  const previous = chain.indexOf(m.id) - 1;
  if (previous >= 0) m.prerequisite = chain[previous];
  missions.push(m);
}
export const tools = [
  [
    "basket",
    "Flight log",
    "Log values with console.log or print and inspect the route and test results.",
  ],
  ["even", "Debugger", "Rewind actions and inspect the first mismatched stop."],
  [
    "stripe",
    "Case browser",
    "Switch between the four test worlds before and after a run.",
  ],
  ["boost", "Test bench", "Run completed tools with custom readings."],
] as const;
export function available(m: Mission, done: string[]) {
  return (
    !m.prerequisite || done.includes(m.prerequisite) || done.includes(m.id)
  );
}
function programs(arg: string, js: string, py: string) {
  return {
    javascript:
      "function solve(" + arg + ") {\n  " + js.replaceAll("\n", "\n  ") + "\n}",
    python: "def solve(" + arg + "):\n    " + py.replaceAll("\n", "\n    "),
  };
}
const fields = [
  [1, 2, 5, 8, 10, 13, 17, 21],
  [0, 4, 6, 9, 12, 14, 20, 24],
  [3],
  [],
];
const readings = [[3, 1, 4, 1, 5, 0], [0, 2, 2, 7], [6], []];
function list(
  zone: "harvest" | "forge",
  id: string,
  name: string,
  goal: string,
  lesson: string,
  hint: string,
  fn: (a: number[]) => number[],
  js: string,
  py: string,
) {
  const cases = (zone === "harvest" ? fields : readings).map((a) => ({
    input: a,
    label: JSON.stringify(a),
    sites: zone === "harvest" ? a : [],
    want: fn([...a]),
  }));
  add({
    zone,
    id,
    name,
    goal,
    lesson,
    hint,
    cases,
    answer: programs("values", js, py),
  });
}
const farm = (
  ...args: Parameters<typeof list> extends [unknown, ...infer R] ? R : never
) => list("harvest", ...args);
farm(
  "basket",
  "First harvest",
  "Collect every carrot in the given order. Finish the loop in the editor.",
  "A loop repeats a step. With [4, 7], tile is 4 on the first pass and 7 on the second. Adding each tile grows the basket from [] to [4] to [4, 7]. Return it after the loop.",
  "Add tile, the current number, instead of a fixed number. Returning inside the loop would stop after one carrot.",
  (a) => a,
  "const basket = [];\nfor (const tile of values) {\n  basket.push(tile);\n}\nreturn basket;",
  "basket = []\nfor tile in values:\n    basket.append(tile)\nreturn basket",
);
farm(
  "gate",
  "North gate",
  "Pick only tile numbers below 10.",
  "A condition decides whether a step runs. For [9, 10], only 9 passes a strict less-than test.",
  "Put the comparison inside the loop, before adding to the basket.",
  (a) => a.filter((x) => x < 10),
  "return values.filter(x => x < 10);",
  "return [x for x in values if x < 10]",
);
farm(
  "even",
  "Moon roots",
  "Harvest even tile numbers, including zero.",
  "The % operator gives the remainder. 7 % 2 gives 1, while 8 % 2 gives 0. Zero itself leaves no remainder.",
  "Keep a number when its remainder after division by two equals zero.",
  (a) => a.filter((x) => x % 2 === 0),
  "return values.filter(x => x % 2 === 0);",
  "return [x for x in values if x % 2 == 0]",
);
farm(
  "crate",
  "Small crate",
  "Take up to the first three carrots.",
  "A slice copies a range of positions. Positions start at 0. Stopping before position 2 takes [8, 3] from [8, 3, 5].",
  "Stop before position 3. A short list should stay short.",
  (a) => a.slice(0, 3),
  "return values.slice(0, 3);",
  "return values[:3]",
);
farm(
  "tail",
  "Last ferry",
  "Load only the last two carrots, in order.",
  "Negative slice positions count back from the end. Starting at −1 takes [6] from [3, 6].",
  "Start two places from the end and omit the stop.",
  (a) => a.slice(-2),
  "return values.slice(-2);",
  "return values[-2:]",
);
farm(
  "reverse",
  "Downhill",
  "Visit all carrots in reverse order.",
  "Reversing [2, 8, 9] starts with 9 and ends with 2. An empty path stays empty.",
  "Copy and reverse in JavaScript, or slice with a step of −1 in Python.",
  (a) => a.reverse(),
  "return [...values].reverse();",
  "return values[::-1]",
);
farm(
  "stride",
  "Skip a beat",
  "Take every other carrot, starting with the first.",
  "A position and a value differ. In [9, 4, 5] the even positions 0 and 2 hold 9 and 5.",
  "Use a step of two or test the position instead of the tile number.",
  (a) => a.filter((_, i) => i % 2 === 0),
  "return values.filter((x, i) => i % 2 === 0);",
  "return values[::2]",
);
farm(
  "belt",
  "Middle terraces",
  "Harvest tiles 5 through 14 inclusive.",
  "Both bounds must hold. A band from 2 through 4 accepts 2 and 4 but rejects 5.",
  "Combine two comparisons with && or Python’s and.",
  (a) => a.filter((x) => x >= 5 && x <= 14),
  "return values.filter(x => x >= 5 && x <= 14);",
  "return [x for x in values if 5 <= x <= 14]",
);
farm(
  "west",
  "West wind",
  "Take carrots in the first column of the five-wide field.",
  "Dividing a tile number by the row width leaves its column as the remainder. Tile 11 sits in column 1.",
  "Find the column of 0, 5 and 10. Keep tiles with that remainder.",
  (a) => a.filter((x) => x % 5 === 0),
  "return values.filter(x => x % 5 === 0);",
  "return [x for x in values if x % 5 == 0]",
);
farm(
  "ends",
  "Bookends",
  "Collect the first and last carrot. Visit a lone carrot once.",
  "An empty list has no endpoints. A one-item list has the same first and last position.",
  "Return lists of length two or less as they are.",
  (a) => a.filter((_, i) => i === 0 || i === a.length - 1),
  "return values.length < 3 ? values : [values[0], values.at(-1)];",
  "return values if len(values) < 3 else [values[0], values[-1]]",
);
farm(
  "rotate",
  "Late pickup",
  "Move the first carrot to the end. Preserve the rest.",
  "Joining slices can rotate a route. [2, 6, 8] splits into [2] and [6, 8], then becomes [6, 8, 2].",
  "Take everything from position 1, then join the first one-item slice.",
  (a) => a.slice(1).concat(a.slice(0, 1)),
  "return values.slice(1).concat(values.slice(0, 1));",
  "return values[1:] + values[:1]",
);
farm(
  "night",
  "Night shift",
  "Collect up to three odd tiles, largest first.",
  "The order of operations matters. In [1, 5, 6, 7], taking three before removing evens loses 7. The field arrives sorted low to high.",
  "Keep odds, reverse the survivors, then take three.",
  (a) =>
    a
      .filter((x) => x % 2)
      .reverse()
      .slice(0, 3),
  "return values.filter(x => x % 2 === 1).reverse().slice(0, 3);",
  "return [x for x in values if x % 2 == 1][::-1][:3]",
);
function shape(
  id: string,
  name: string,
  goal: string,
  lesson: string,
  hint: string,
  keep: (r: number, c: number, n: number) => boolean,
  js: string,
  py = js,
) {
  const cases = [5, 3, 1].map((n) => {
    const want = Array.from({ length: n * n }, (_, i) => i).filter((i) =>
      keep(Math.floor(i / n), i % n, n),
    );
    return { input: n, label: "n = " + n, sites: want, want };
  });
  add({
    id,
    zone: "mosaic",
    name,
    goal,
    lesson,
    hint,
    cases,
    answer: programs(
      "n",
      "const path = [];\nfor (let r = 0; r < n; r++) {\n  for (let c = 0; c < n; c++) {\n    if (" +
        js +
        ") path.push(r * n + c);\n  }\n}\nreturn path;",
      "path = []\nfor r in range(n):\n    for c in range(n):\n        if " +
        py +
        ":\n            path.append(r * n + c)\nreturn path",
    ),
  });
}
shape(
  "stripe",
  "First light",
  "Light the top row.",
  "A loop inside another loop visits every column c for each row r. On a 3-wide grid, row 1 column 2 is tile 1 × 3 + 2 = 5.",
  "The top row has index 0. Change the condition, keeping the tile formula.",
  (r) => r === 0,
  "r === 0",
  "r == 0",
);
shape(
  "mast",
  "Mast",
  "Light the last column.",
  "Counting starts at zero. A width of 3 gives columns 0, 1 and 2.",
  "Compare c to one less than n.",
  (_, c, n) => c === n - 1,
  "c === n - 1",
  "c == n - 1",
);
shape(
  "slope",
  "Sunbeam",
  "Light the diagonal from top left to bottom right.",
  "Each step advances both coordinates by one. The middle of a 3 × 3 grid is (1, 1).",
  "Compare the row and column for equality.",
  (r, c) => r === c,
  "r === c",
  "r == c",
);
shape(
  "back",
  "Reflection",
  "Draw the opposite diagonal from top right to bottom left.",
  "Moving down adds one to the row while moving left subtracts one from the column. Their sum stays fixed.",
  "At the top right, r + c equals n − 1.",
  (r, c, n) => r + c === n - 1,
  "r + c === n - 1",
  "r + c == n - 1",
);
shape(
  "stairs",
  "Staircase",
  "Fill the main diagonal and everything below it.",
  "On row 2 the first three columns qualify. On row 0 only column 0 qualifies.",
  "Compare c to r. Include equality.",
  (r, c) => c <= r,
  "c <= r",
);
shape(
  "tiles",
  "Checkerboard",
  "Light alternating tiles starting with the top left. Shift by one each row.",
  "The neighboring squares (0, 1) and (1, 0) both have an odd coordinate sum.",
  "Check the remainder of the sum after dividing by 2.",
  (r, c) => (r + c) % 2 === 0,
  "(r + c) % 2 === 0",
  "(r + c) % 2 == 0",
);
shape(
  "cross",
  "Crossroads",
  "Draw a plus through the center.",
  "All boards have odd width. For width 7 the middle index is (7 − 1) / 2 = 3.",
  "Keep a tile when either coordinate is the middle.",
  (r, c, n) => r * 2 === n - 1 || c * 2 === n - 1,
  "r*2 === n-1 || c*2 === n-1",
  "r*2 == n-1 or c*2 == n-1",
);
shape(
  "xray",
  "Twin beams",
  "Light both diagonals, sharing their center.",
  "A single either-or test lets (1, 1) pass once on a 3-wide X, even though both tests succeed.",
  "Combine the Sunbeam and Reflection rules with || or Python’s or.",
  (r, c, n) => r === c || r + c === n - 1,
  "r === c || r+c === n-1",
  "r == c or r+c == n-1",
);
shape(
  "frame",
  "Sea wall",
  "Outline the square with a one-tile border.",
  "A border tile touches an outside edge. On a 3-wide grid only (1, 1) touches none.",
  "Test each coordinate against both 0 and n − 1.",
  (r, c, n) => [r, c].some((x) => x === 0 || x === n - 1),
  "r === 0 || c === 0 || r === n-1 || c === n-1",
  "r in (0,n-1) or c in (0,n-1)",
);
shape(
  "pool",
  "Tide pool",
  "Fill only the interior, leaving the entire border dark.",
  "Excluding edges on a 3-wide board leaves one square. A 1-wide board has no interior.",
  "Require both coordinates to be strictly between 0 and n − 1.",
  (r, c, n) => Math.min(r, c) > 0 && Math.max(r, c) < n - 1,
  "r > 0 && c > 0 && r < n-1 && c < n-1",
  "0 < r < n-1 and 0 < c < n-1",
);
shape(
  "corners",
  "Four fires",
  "Place a light at each distinct corner.",
  "A corner touches a horizontal edge and a vertical edge. A 1-wide board has just one unique tile.",
  "Group the two tests for the row, then the two for the column.",
  (r, c, n) => (!r || r === n - 1) && (!c || c === n - 1),
  "(r === 0 || r === n-1) && (c === 0 || c === n-1)",
  "r in (0,n-1) and c in (0,n-1)",
);
shape(
  "diamond",
  "Prism heart",
  "Fill a diamond. Keep tiles within (n − 1) / 2 horizontal plus vertical steps of the center.",
  "Distance counts steps without diagonals. From (2, 2) to (1, 0) costs 1 + 2 = 3 steps. Absolute value removes the minus sign.",
  "Add the absolute differences from the middle and include the boundary.",
  (r, c, n) =>
    Math.abs(r - (n - 1) / 2) + Math.abs(c - (n - 1) / 2) <= (n - 1) / 2,
  "Math.abs(r-(n-1)/2) + Math.abs(c-(n-1)/2) <= (n-1)/2",
  "abs(r-(n-1)/2) + abs(c-(n-1)/2) <= (n-1)/2",
);
const forge = (
  ...args: Parameters<typeof list> extends [unknown, ...infer R] ? R : never
) => list("forge", ...args);
forge(
  "boost",
  "Signal booster",
  "Double every reading.",
  "Transforming a list replaces each value in place order. Adding one to [2, 5] gives [3, 6]. The result still has two items.",
  "Multiply each value by 2 before adding it to the output.",
  (a) => a.map((x) => 2 * x),
  "return values.map(x => x * 2);",
  "return [x * 2 for x in values]",
);
forge(
  "limit",
  "Safety valve",
  "Cap each reading at 4.",
  "A cap keeps small values and lowers large ones. A cap of 3 turns [1, 7] into [1, 3].",
  "Choose the smaller of the reading and the cap.",
  (a) => a.map((x) => Math.min(4, x)),
  "return values.map(x => Math.min(x, 4));",
  "return [min(x, 4) for x in values]",
);
forge(
  "drain",
  "Drain pump",
  "Subtract 2 from each reading without going below zero.",
  "A floor sets the lowest allowed result. A tank holding 1 cannot supply 2, so it ends at 0.",
  "Choose the larger of zero and the difference.",
  (a) => a.map((x) => Math.max(0, x - 2)),
  "return values.map(x => Math.max(0, x - 2));",
  "return [max(0, x - 2) for x in values]",
);
forge(
  "meter",
  "Charge meter",
  "Return one number in a list, the total charge. Empty input gives [0].",
  "A running total remembers previous readings. Adding [2, 5] to a starting total of 0 takes it to 2, then 7.",
  "Start at zero outside the loop. Wrap the final total in brackets.",
  (a) => [a.reduce((s, x) => s + x, 0)],
  "let total = 0;\nfor (const x of values) total += x;\nreturn [total];",
  "return [sum(values)]",
);
forge(
  "peak",
  "Peak detector",
  "Return the largest reading in a list, or [] when empty.",
  "Keep the best reading so far. With [2, 6, 4], 6 replaces 2 and beats 4.",
  "Check the length before taking the maximum.",
  (a) => (a.length ? [Math.max(...a)] : []),
  "return values.length ? [Math.max(...values)] : [];",
  "return [max(values)] if values else []",
);
forge(
  "alarm",
  "Alarm panel",
  "Return positions of readings above 3.",
  "For [8, 2, 5] the alarm positions are [0, 2]. The readings tell you when to act, the positions tell you where.",
  "Loop over positions i and test values[i].",
  (a) => a.flatMap((x, i) => (x > 3 ? [i] : [])),
  "const out = [];\nfor (let i=0; i<values.length; i++) {\n  if (values[i] > 3) out.push(i);\n}\nreturn out;",
  "return [i for i,x in enumerate(values) if x > 3]",
);
forge(
  "rank",
  "Parts sorter",
  "Sort readings from smallest to largest. Keep repeats.",
  "Ordering [5, 2, 2] gives [2, 2, 5]. In JavaScript a numeric comparator avoids putting 10 before 2 as text.",
  "Use a minus b as the JavaScript comparator or sorted in Python.",
  (a) => a.sort((a, b) => a - b),
  "return [...values].sort((a,b) => a-b);",
  "return sorted(values)",
);
forge(
  "unique",
  "Duplicate trap",
  "Keep the first occurrence of each reading in arrival order.",
  "A collection of seen readings lets [3, 2, 3] skip the second 3. Sorting would lose arrival order.",
  "Only append a reading when the output does not contain it yet.",
  (a) => [...new Set(a)],
  "return [...new Set(values)];",
  "out = []\nfor x in values:\n    if x not in out:\n        out.append(x)\nreturn out",
);
forge(
  "delta",
  "Vibration gauge",
  "Report the absolute change between each neighboring pair.",
  "A change from 6 to 2 has size 4. Two readings produce one change. One reading produces none.",
  "Start at index 1 and compare each reading with its predecessor.",
  (a) => a.slice(1).map((x, i) => Math.abs(x - a[i])),
  "return values.slice(1).map((x,i) => Math.abs(x-values[i]));",
  "return [abs(values[i]-values[i-1]) for i in range(1,len(values))]",
);
forge(
  "prefix",
  "Battery history",
  "Show the total after every reading.",
  "A meter that records each update turns [2, 1, 4] into [2, 3, 7]. The last total alone loses the history.",
  "Append the updated total inside the loop.",
  (a) => a.map((_, i) => a.slice(0, i + 1).reduce((s, x) => s + x, 0)),
  "let total = 0;\nreturn values.map(x => { total += x; return total; });",
  "out = []\ntotal = 0\nfor x in values:\n    total += x\n    out.append(total)\nreturn out",
);
forge(
  "pairs",
  "Twin press",
  "Add consecutive pairs, keeping a spare last reading as it is.",
  "Pairing [5, 2, 4] gives [7, 4]. The next pair starts two positions later.",
  "Advance by two. Use zero for a missing partner.",
  (a) => a.flatMap((x, i) => (i % 2 ? [] : [x + (a[i + 1] ?? 0)])),
  "const out = [];\nfor (let i=0; i<values.length; i+=2) out.push(values[i]+(values[i+1] ?? 0));\nreturn out;",
  "return [sum(values[i:i+2]) for i in range(0,len(values),2)]",
);
forge(
  "histogram",
  "Spectrum analyzer",
  "Return four counts in order for readings 0, 1, 2 and 3 or higher.",
  "A tally uses a reading to choose a counter. [2, 2, 6] increments counter 2 twice and the last counter once, giving [0, 0, 2, 1].",
  "Start with four zeros. Cap the counter index at 3 before adding one.",
  (a) => [0, 1, 2, 3].map((k) => a.filter((x) => Math.min(x, 3) === k).length),
  "const out = [0,0,0,0];\nfor (const x of values) out[Math.min(x,3)]++;\nreturn out;",
  "out = [0,0,0,0]\nfor x in values:\n    out[min(x,3)] += 1\nreturn out",
);
const towers = [
  [
    [7, 2, 1],
    [2, 8, 1],
    [18, 8, 2],
    [11, 0, 2],
    [20, 5, 3],
    [4, 6, 3],
  ],
  [
    [0, 0, 2],
    [5, 3, 2],
    [9, 3, 1],
  ],
  [[6, 7, 1]],
  [],
];
function relay(
  id: string,
  name: string,
  goal: string,
  lesson: string,
  hint: string,
  query: string,
  wants: number[][],
) {
  const cases = towers.map((rows, i) => {
    const label = rows.map((r) => "(" + r.join(", ") + ")").join(", ");
    return {
      input:
        "CREATE TABLE towers(id INTEGER PRIMARY KEY, power INTEGER, sector INTEGER);" +
        (label ? "INSERT INTO towers VALUES " + label + ";" : ""),
      label: label || "Empty table",
      sites: rows.map((r) => r[0]),
      want: wants[i],
    };
  });
  add({
    id,
    zone: "relay",
    name,
    goal,
    lesson,
    hint,
    cases,
    answer: {
      sql:
        "SELECT " +
        (["lead", "crowd"].includes(id) ? "MIN(id)" : "id") +
        " FROM towers\n" +
        query +
        ";",
    },
  });
}
relay(
  "scan",
  "Radio check",
  "Visit every tower by increasing id.",
  "SELECT picks columns. FROM names the table. ORDER BY puts rows in order. Sorting ids 8 and 1 ascending sends Pip to 1 first.",
  "Choose id alone and order by that same column.",
  "ORDER BY id",
  [[2, 4, 7, 11, 18, 20], [0, 5, 9], [6], []],
);
relay(
  "blackout",
  "Blackout",
  "Visit towers with zero power by increasing id.",
  "WHERE keeps rows that pass a test. A tower with power 1 still has a charge.",
  "Use = to test power before sorting.",
  "WHERE power = 0 ORDER BY id",
  [[11], [0], [], []],
);
relay(
  "high",
  "High voltage",
  "Visit towers with power at least 5 by increasing id.",
  "A threshold can include the boundary. Power 5 passes an at-least-5 test.",
  "Use >= to include the threshold.",
  "WHERE power >= 5 ORDER BY id",
  [[2, 4, 18, 20], [], [6], []],
);
relay(
  "sector",
  "Outer loop",
  "Visit sectors 1 and 3 by decreasing id.",
  "IN tests membership. A sector in (2, 4) may be 2 or 4. DESC puts larger values first.",
  "Use IN with the sector numbers and DESC with id.",
  "WHERE sector IN (1,3) ORDER BY id DESC",
  [[20, 7, 4, 2], [9], [6], []],
);
relay(
  "band",
  "Safe band",
  "Visit towers with power from 2 to 6 inclusive by increasing id.",
  "BETWEEN includes both ends. BETWEEN 1 AND 3 accepts 1, 2 and 3.",
  "Place both bounds in the WHERE clause.",
  "WHERE power BETWEEN 2 AND 6 ORDER BY id",
  [[4, 7, 20], [5, 9], [], []],
);
relay(
  "priority",
  "Priority line",
  "Visit all towers by highest power first, breaking ties by lowest id.",
  "A second sorting column decides ties. If ids 7 and 3 have equal power, 3 goes first.",
  "Give power and id their own sort directions.",
  "ORDER BY power DESC, id ASC",
  [[2, 18, 4, 20, 7, 11], [5, 9, 0], [6], []],
);
relay(
  "backup",
  "Backup pair",
  "Pick up to two weakest powered towers. Skip zeros and break ties by lower id.",
  "LIMIT caps the sorted result. With powers 0, 2, 4, dropping zero before taking one reaches 2.",
  "Filter, order by power then id, and limit the final rows.",
  "WHERE power > 0 ORDER BY power, id LIMIT 2",
  [[7, 20], [5, 9], [6], []],
);
relay(
  "runner",
  "Second channel",
  "Visit only the second tower in priority order, highest power then lowest id.",
  "OFFSET skips earlier rows. Skipping one row in a one-row result leaves nothing.",
  "Use LIMIT 1 with OFFSET 1 after sorting.",
  "ORDER BY power DESC, id LIMIT 1 OFFSET 1",
  [[18], [9], [], []],
);
relay(
  "mean",
  "Above average",
  "Visit towers stronger than the fleet average by increasing id.",
  "AVG combines all powers into one mean. With [1, 3] the mean is 2 and only 3 is above it.",
  "Compare power to a parenthesized SELECT AVG(power) over the whole table.",
  "WHERE power > (SELECT AVG(power) FROM towers) ORDER BY id",
  [[2, 4, 18, 20], [5, 9], [], []],
);
relay(
  "lead",
  "Sector captains",
  "Visit the lowest id in each sector in sector order.",
  "GROUP BY collects rows with the same key. MIN(id) picks one number from each group.",
  "Group by sector and sort the groups by sector.",
  "GROUP BY sector ORDER BY sector",
  [[2, 11, 4], [9, 0], [6], []],
);
relay(
  "crowd",
  "Crowded channels",
  "Visit the lowest id in each sector with at least two towers, in sector order.",
  "HAVING filters whole groups. COUNT(*) counts rows, including towers with no power.",
  "Keep groups whose count reaches two.",
  "GROUP BY sector HAVING COUNT(*) >= 2 ORDER BY sector",
  [[2, 11, 4], [0], [], []],
);
relay(
  "summit",
  "Summit broadcast",
  "Visit every tower tied for strongest in its sector, by increasing id.",
  "A nested query can read the outer row. For a sector with powers 4, 7, 7 both sevens match its maximum.",
  "Name the outer tower t. Match the inner sector to t.sector before calculating MAX.",
  "AS t WHERE power = (SELECT MAX(power) FROM towers AS s WHERE s.sector = t.sector) ORDER BY id",
  [[2, 4, 18], [5, 9], [6], []],
);
export function guide(m: Mission, l: Language) {
  if (l === "sql")
    return (
      "sql/" +
      (["lead", "crowd", "mean", "summit"].includes(m.id)
        ? "aggregation"
        : ["blackout", "high", "sector", "band"].includes(m.id)
          ? "nulls-and-predicates"
          : "ordering-and-pagination")
    );
  if (l === "python")
    return (
      "python/" +
      (["tail", "crate", "stride", "reverse", "rotate"].includes(m.id)
        ? "slicing-and-unpacking"
        : m.id === "rank"
          ? "sorting-and-ranking"
          : "loops-and-lists")
    );
  return (
    "javascript/" +
    (m.zone === "mosaic"
      ? "operators-and-destructuring"
      : ["basket", "unique", "meter"].includes(m.id)
        ? "collections-and-immutability"
        : "array-method-selection")
  );
}
export function starter(m: Mission, l: Language) {
  if (l === "sql") return "SELECT id FROM towers\nORDER BY ___;";
  if (m.zone === "mosaic")
    return m.answer[l]!.replace(/if \(.*\) path/, "if (___) path").replace(
      /if .*:/,
      "if ___:",
    );
  if (m.id === "basket") return m.answer[l]!.replace("(tile)", "(___)");
  return l === "python"
    ? "def solve(values):\n    out = []\n    for x in values:\n        out.append(x)\n    return out"
    : "function solve(values) {\n  const out = [];\n  for (const x of values) {\n    out.push(x);\n  }\n  return out;\n}";
}
export type Result = { actual?: unknown; error?: string; lines?: string[] };
export function assess(m: Mission, t: Trial, result: Result) {
  const raw = result.actual;
  const invalid = (error: string) => ({
    error,
    path: [] as number[],
    pass: false,
    index: 0,
  });
  if (result.error) return invalid(result.error);
  if (!Array.isArray(raw))
    return invalid(
      "Return a list of numbers. Wrap a single answer in brackets, like [3].",
    );
  if (
    m.zone === "relay" &&
    raw.some((r) => !Array.isArray(r) || r.length !== 1)
  )
    return invalid("Select just one column, the tower id.");
  const path: number[] = m.zone === "relay" ? raw.map((r) => r[0]) : raw;
  const max =
    m.zone === "forge"
      ? 9999
      : typeof t.input === "number"
        ? t.input * t.input - 1
        : 24;
  if (
    path.length > 64 ||
    path.some((n) => !Number.isInteger(n) || n < 0 || n > max)
  )
    return invalid("Use up to 64 whole numbers from 0 to " + max + ".");
  let index = 0;
  while (index < path.length && path[index] === t.want[index]) index++;
  const pass = index === path.length && index === t.want.length;
  return {
    path,
    pass,
    index,
    error: pass
      ? ""
      : "Step " +
        (index + 1) +
        " needed " +
        (t.want[index] ?? "the end") +
        ", got " +
        (path[index] ?? "the end") +
        ". " +
        (m.zone !== "relay" && index === 1 && path.length === 1
          ? "Check whether return stops your loop early."
          : m.hint),
  };
}
export type Core = {
  advance: (cell: number, goal: number, width: number) => number;
  terrace: (x: number, y: number, n: number, seed: number) => number;
};
export type Frame = { cell: number; count: number };
export function trace(core: Core, n: number, targets: number[]) {
  let cell = n * (n - 1);
  const frames: Frame[] = [{ cell, count: 0 }];
  targets.forEach((goal, count) => {
    if (goal < 0 || goal >= n * n || !Number.isInteger(goal))
      throw Error("Outside the island");
    while (cell !== goal) {
      cell = core.advance(cell, goal, n);
      frames.push({ cell, count });
    }
    frames.push({ cell, count: count + 1 });
  });
  return frames;
}
