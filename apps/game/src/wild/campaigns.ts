export type Language = "javascript" | "sql" | "python";
type Case = [unknown, unknown];
export type Puzzle = {
  id: string;
  lesson: string;
  prompt: string;
  hint: string;
} & (
  | { kind: "trace" | "repair"; snippet: string; answer: string }
  | { kind: "order"; lines: string[] }
  | { kind: "choose"; choices: string[]; answer: string }
  | { kind: "code"; starter: string; cases: Case[] }
);
export type Chapter = {
  id: string;
  title: string;
  foe: string;
  tasks: Puzzle[];
};
export type Quest = {
  language: Language;
  name: string;
  title: string;
  biome: string;
  chapters: Chapter[];
};
function trace(
  id: string,
  lesson: string,
  snippet: string,
  answer: string,
  hint: string,
  prompt = "What is printed? Enter the value without quotes.",
): Puzzle {
  return { id, lesson, snippet, answer, hint, prompt, kind: "trace" };
}
function fix(
  id: string,
  lesson: string,
  snippet: string,
  answer: string,
  hint: string,
  prompt = "Replace ___ with the missing token.",
): Puzzle {
  return { id, lesson, snippet, answer, hint, prompt, kind: "repair" };
}
function order(
  id: string,
  lesson: string,
  prompt: string,
  lines: string[],
  hint: string,
): Puzzle {
  return { id, lesson, prompt, lines, hint, kind: "order" };
}
function pick(
  id: string,
  lesson: string,
  prompt: string,
  choices: string[],
  answer: string,
  hint: string,
): Puzzle {
  return { id, lesson, prompt, choices, answer, hint, kind: "choose" };
}
function code(
  id: string,
  lesson: string,
  prompt: string,
  starter: string,
  cases: Case[],
  hint: string,
): Puzzle {
  return { id, lesson, prompt, starter, cases, hint, kind: "code" };
}
function stage(
  id: string,
  title: string,
  foe: string,
  ...tasks: Puzzle[]
): Chapter {
  return { id, title, foe, tasks };
}
const js = "function solve(values) {\n  // Return your answer here\n  \n}";
const py = "def solve(values):\n    # Return your answer here\n    pass";
const arr = "array-method-selection",
  scope = "scope-and-closures",
  loop = "event-loop",
  sets = "collections-and-immutability";
const sqlFixture = (rows: string) =>
  "CREATE TABLE loot(id INTEGER, hero TEXT, gold INTEGER);" +
  (rows ? " INSERT INTO loot VALUES " + rows + ";" : "");
const group = "aggregation",
  sort = "ordering-and-pagination",
  nulls = "nulls-and-predicates";
const lists = "loops-and-lists",
  dict = "dictionaries-and-missing-values",
  slice = "slicing-and-unpacking",
  mut = "objects-names-and-mutability";
export const quests: Quest[] = [
  {
    language: "javascript",
    name: "JavaScript",
    title: "The lantern thieves",
    biome: "forest",
    chapters: [
      stage(
        "lanterns",
        "Lantern grove",
        "Briar slime",
        trace(
          "coal",
          "values-and-types",
          'console.log("2" + 3 * 2)',
          "26",
          "Multiplication runs first. The left side of + is text.",
        ),
        fix(
          "zero",
          "operators-and-destructuring",
          "const charges = 0;\nconsole.log(charges ___ 5); // 0",
          "??",
          "The fallback should apply only to null and undefined.",
          "Fill the blank with the nullish fallback operator.",
        ),
        pick(
          "empty",
          "values-and-types",
          "Which guard rejects an empty array of torches?",
          ["if (!torches)", "if (torches.length === 0)", "if (torches === [])"],
          "if (torches.length === 0)",
          "An array is truthy even when it has no elements.",
        ),
      ),
      stage(
        "scouts",
        "Scout camp",
        "Moss raider",
        order(
          "path",
          arr,
          "Build the chain that doubles only positive charges.",
          [
            "const light = charges",
            ".filter(n => n > 0)",
            ".map(n => n * 2);",
            "console.log(light);",
          ],
          "Use the semicolon to spot the last transformation.",
        ),
        trace(
          "slice",
          arr,
          "const x = [3, 7, 9];\nx.slice(1);\nconsole.log(x[0])",
          "3",
          "slice returns a separate array.",
        ),
        code(
          "embers",
          arr,
          "Return a new array of the strictly positive numbers, doubled in their original order.",
          js,
          [
            [
              [0, 2, -1, 3],
              [4, 6],
            ],
            [[], []],
            [[-5, 0], []],
            [
              [1, 1, 5],
              [2, 2, 10],
            ],
          ],
          "Filter first, then map.",
        ),
      ),
      stage(
        "echoes",
        "Echo burrow",
        "Cave wisp",
        trace(
          "counter",
          scope,
          "function forge(){ let n=1; return () => ++n }\nconst a=forge(), b=forge();\na(); a(); console.log(b())",
          "2",
          "Each call to forge creates an independent binding.",
        ),
        fix(
          "capture",
          scope,
          "for (___ i=0;i<3;i++) {\n  queueMicrotask(() => console.log(i))\n} // 0 1 2",
          "let",
          "Use a mutable block-scoped declaration.",
        ),
        trace(
          "shadow",
          scope,
          "let x = 4;\nfunction f(x){ x += 2; return x }\nf(x); console.log(x)",
          "4",
          "The parameter shadows the outer name.",
        ),
      ),
      stage(
        "clock",
        "Clockwork watch",
        "Hourglass imp",
        order(
          "tick",
          loop,
          'Order the logs from first to last.\nconsole.log("A"); setTimeout(()=>console.log("B"),0); Promise.resolve().then(()=>console.log("C")); console.log("D")',
          ["A", "D", "C", "B"],
          "Finish synchronous code, drain microtasks, then timers.",
        ),
        pick(
          "async-filter",
          arr,
          "Why does [1,2].filter(async x => x > 1) keep both entries?",
          [
            "The callback never runs",
            "Each return value is a truthy Promise",
            "filter waits for both answers",
          ],
          "Each return value is a truthy Promise",
          "filter checks the immediate return value.",
        ),
        fix(
          "batch",
          "promises-and-async-await",
          "const items = await Promise.___(requests);",
          "all",
          "One rejection rejects this combined promise.",
          "Name the Promise method that returns results in input order and rejects on the first rejection.",
        ),
      ),
      stage(
        "ledger",
        "Smuggler’s ledger",
        "Rune keeper",
        trace(
          "unique",
          sets,
          'console.log(new Set([1,"1",1,2]).size)',
          "3",
          "Text and numbers are different keys.",
        ),
        code(
          "dupes",
          sets,
          "Return the first number encountered a second time. Return null if nothing repeats.",
          js,
          [
            [[3, 1, 1, 3], 1],
            [[0, 0], 0],
            [[2, 4], null],
            [[], null],
            [[-1, 3, -1], -1],
          ],
          "Keep a Set of values you have seen.",
        ),
        fix(
          "keys",
          sets,
          "const seen = new Set([1]);\nconsole.log(seen.___(1)); // true",
          "has",
          "Membership is a method on Set.",
        ),
      ),
      stage(
        "dawn",
        "The last beacon",
        "Dawnwyrm",
        trace(
          "alias",
          sets,
          "const a = [{n:2}];\nconst b = [...a]; b[0].n++;\nconsole.log(a[0].n)",
          "3",
          "Spread copies the outer array only.",
        ),
        order(
          "nested",
          loop,
          'Order the logs.\nqueueMicrotask(()=>{console.log("owl");queueMicrotask(()=>console.log("sun"))});\nqueueMicrotask(()=>console.log("fox"));console.log("ash");',
          ["ash", "owl", "fox", "sun"],
          "A nested microtask joins the back of the queue.",
        ),
        trace(
          "vault",
          scope,
          "const make = x => () => x++;\nconst a=make(2); const b=a;\nconsole.log(a()+b()+a());",
          "9",
          "Both references use one closure. Post-increment returns the old value.",
        ),
      ),
    ],
  },
  {
    language: "sql",
    name: "SQL",
    title: "The flooded archive",
    biome: "temple",
    chapters: [
      stage(
        "gate",
        "Archive gate",
        "Ink slime",
        fix(
          "unknown",
          nulls,
          "SELECT * FROM loot WHERE gold ___ NULL;",
          "IS",
          "Equality against NULL evaluates to unknown.",
          "Return only missing gold values.",
        ),
        trace(
          "count",
          group,
          "WITH t(x) AS (VALUES (2),(NULL),(2)) SELECT COUNT(x) FROM t;",
          "2",
          "COUNT(expression) ignores NULL.",
          "Enter the single result value.",
        ),
        pick(
          "row",
          "tables-and-keys",
          "Which rule identifies one row and prevents NULL keys?",
          ["Foreign key", "Primary key", "Index on a nullable column"],
          "Primary key",
          "A table has at most one primary key.",
        ),
      ),
      stage(
        "stairs",
        "Sunken stairs",
        "Silt knight",
        order(
          "clauses",
          sort,
          "Build a query for the three richest heroes.",
          [
            "SELECT hero, gold",
            "FROM loot",
            "WHERE gold IS NOT NULL",
            "ORDER BY gold DESC, id",
            "LIMIT 3;",
          ],
          "Filter rows before sorting them.",
        ),
        fix(
          "tie",
          sort,
          "SELECT id FROM loot ORDER BY gold DESC, id ___;",
          "ASC",
          "Lowest ID first.",
          "Write the direction for smaller IDs first on ties.",
        ),
        trace(
          "skip",
          sort,
          "WITH t(x) AS (VALUES(8),(1),(4))\nSELECT x FROM t ORDER BY x LIMIT 1 OFFSET 1;",
          "4",
          "Sort first. Offset skips the first row.",
          "Which single number comes back?",
        ),
      ),
      stage(
        "toll",
        "The toll house",
        "Gilded sentinel",
        fix(
          "groups",
          group,
          "SELECT hero, SUM(gold) FROM loot GROUP BY hero ___ SUM(gold) >= 10;",
          "HAVING",
          "Filter groups after aggregation.",
        ),
        code(
          "sum",
          group,
          "loot(id, hero, gold) has one row per chest. Return hero and total gold per hero with total ≥ 10, sorted by hero ascending.",
          "SELECT \nFROM loot\n",
          [
            [
              sqlFixture("(1,\'Zoe\',9),(2,\'Ada\',10),(3,\'Zoe\',3)"),
              [
                ["Ada", 10],
                ["Zoe", 12],
              ],
            ],
            [sqlFixture(""), []],
            [sqlFixture("(1,\'Eli\',NULL),(2,\'Ada\',9)"), []],
            [sqlFixture("(1,\'Pia\',5),(2,\'Pia\',5)"), [["Pia", 10]]],
          ],
          "Group by hero and filter groups with HAVING.",
        ),
        trace(
          "distinct",
          group,
          "WITH t(x) AS (VALUES(2),(2),(NULL),(5)) SELECT COUNT(DISTINCT x) FROM t;",
          "2",
          "Ignore NULL and count each remaining value once.",
          "Enter the result.",
        ),
      ),
      stage(
        "aqueduct",
        "The dry aqueduct",
        "Stone mimic",
        pick(
          "left",
          "joins",
          "Keep every hero, even those with no chest. Which join starts from heroes?",
          ["INNER JOIN", "LEFT JOIN", "CROSS JOIN"],
          "LEFT JOIN",
          "Unmatched right-side columns become NULL.",
        ),
        trace(
          "multiply",
          "joins",
          "Two heroes each own three chests. Each chest has two gems.",
          "12",
          "One output row per gem.",
          "How many rows after inner joining heroes to chests and then gems on ownership?",
        ),
        fix(
          "empty-join",
          group,
          "SELECT h.id, COUNT(c.___) FROM heroes h LEFT JOIN chests c ON c.hero=h.id GROUP BY h.id;",
          "id",
          "Use the non-null chest key.",
          "chests(id, hero) has primary key id. Count matched chest keys even when a hero has none.",
        ),
      ),
      stage(
        "keys",
        "The key room",
        "Iron librarian",
        order(
          "rank",
          "window-functions",
          "Assign a unique position within each guild.",
          [
            "SELECT hero, ROW_NUMBER() OVER (",
            "PARTITION BY guild",
            "ORDER BY gold DESC, id",
            ") AS pos FROM heroes;",
          ],
          "Partition before ordering.",
        ),
        code(
          "richest",
          sort,
          "loot(id, hero, gold) has unique IDs. Return only the id of the richest chest with known gold. On ties choose the smallest id. No eligible chest means no rows.",
          "SELECT id\nFROM loot\n",
          [
            [sqlFixture("(4,\'A\',5),(2,\'B\',5),(1,\'C\',1)"), [[2]]],
            [sqlFixture("(3,\'Z\',NULL)"), []],
            [sqlFixture(""), []],
            [sqlFixture("(7,\'Z\',-2),(8,\'B\',0)"), [[8]]],
          ],
          "Use IS NOT NULL, two sort keys and LIMIT.",
        ),
        trace(
          "dense",
          "window-functions",
          "Scores in descending order: 90, 90, 70, 40.",
          "2",
          "Dense ranks have no gaps.",
          "What DENSE_RANK does 70 get when ranked by score descending?",
        ),
      ),
      stage(
        "seal",
        "Seal of the deep",
        "Archive drake",
        fix(
          "union",
          "set-operations",
          "SELECT id FROM a UNION ___ SELECT id FROM b;",
          "ALL",
          "Plain UNION removes duplicate rows.",
          "Preserve every duplicate.",
        ),
        pick(
          "rollback",
          "transactions-and-isolation",
          "A transfer debited a purse, then the credit failed. Both statements are inside one open transaction. What abandons the debit?",
          ["COMMIT", "ROLLBACK", "SELECT DISTINCT"],
          "ROLLBACK",
          "Undo the transaction.",
        ),
        trace(
          "null-trap",
          nulls,
          "WITH t(x) AS (VALUES(1),(2),(3)) SELECT COUNT(*) FROM t WHERE x NOT IN (2,NULL);",
          "0",
          "The nonmatching rows evaluate to unknown.",
          "How many rows pass the filter?",
        ),
      ),
    ],
  },
  {
    language: "python",
    name: "Python",
    title: "Ashes of the forge",
    biome: "forge",
    chapters: [
      stage(
        "coal",
        "Coal yard",
        "Cinder slime",
        trace(
          "repeat",
          "values-and-input",
          'print("7" * 2)',
          "77",
          "A string times an integer repeats.",
        ),
        fix(
          "range",
          lists,
          "for n in range(1, ___):\n    print(n) # 1, 2, 3",
          "4",
          "The stop is excluded.",
          "Fill in the integer stop.",
        ),
        pick(
          "truth",
          "decisions-and-indentation",
          "Which value is false in an if condition?",
          ['"False"', "[0]", "[]"],
          "[]",
          "Empty containers are falsy.",
        ),
      ),
      stage(
        "bellows",
        "Broken bellows",
        "Ash raider",
        order(
          "total",
          lists,
          "Build a loop that prints the total once.",
          ["total = 0", "for n in values:", "    total += n", "print(total)"],
          "The addition belongs inside the loop.",
        ),
        trace(
          "last",
          slice,
          "print([4, 7, 9][-2])",
          "7",
          "Count from the end starting at −1.",
        ),
        code(
          "fuel",
          lists,
          "Return the sum of the even integers in values, including negative even numbers.",
          py,
          [
            [[1, 4, 6], 10],
            [[], 0],
            [[-8, 0, 3], -8],
            [[7, 7], 0],
          ],
          "Use % 2 to test divisibility.",
        ),
      ),
      stage(
        "cart",
        "The ore cart",
        "Coal mimic",
        trace(
          "names",
          mut,
          "a = [1]\nb = a\nb.append(2)\nprint(len(a))",
          "2",
          "Both names point at one list.",
        ),
        fix(
          "copy",
          slice,
          "ores = [1, 2]\ncopy = ores[___]",
          ":",
          "Leave both slice bounds empty.",
          "Use a single character for a full shallow slice.",
        ),
        trace(
          "step",
          slice,
          'print("embers"[1::2])',
          "mes",
          "Take indices 1, 3 and 5.",
        ),
      ),
      stage(
        "hoard",
        "Miner’s cache",
        "Gem thief",
        fix(
          "missing",
          dict,
          'print(stock.___("ruby", 0))',
          "get",
          "Supply a default value without inserting a key.",
          "Read a missing key as zero.",
        ),
        trace(
          "overwrite",
          dict,
          'd = {"a": 1, "b": 2}\nd["a"] = 7\nprint(len(d))',
          "2",
          "Replacing a value keeps the same key.",
        ),
        pick(
          "exception",
          "tracebacks-and-debugging",
          'Which exception does {}["ore"] raise?',
          ["IndexError", "KeyError", "TypeError"],
          "KeyError",
          "The mapping has no such key.",
        ),
      ),
      stage(
        "smelt",
        "Smelter’s oath",
        "Brass warden",
        trace(
          "sort",
          "sorting-and-ranking",
          'print(sorted(["tin","iron","ore"], key=len)[1])',
          "ore",
          "Equal lengths keep their input order.",
        ),
        code(
          "unique",
          dict,
          "Return a list of ore names with duplicates removed. Keep the first occurrence of each name in order.",
          py,
          [
            [
              ["tin", "ore", "tin"],
              ["tin", "ore"],
            ],
            [[], []],
            [
              ["z", "a", "z", "b"],
              ["z", "a", "b"],
            ],
            [
              ["Fe", "fe", "Fe"],
              ["Fe", "fe"],
            ],
          ],
          "Track seen names, or use insertion-ordered dictionary keys.",
        ),
        order(
          "guard",
          "functions-from-scratch",
          "Put the early return before the division.",
          [
            "def average(values):",
            "    if not values:",
            "        return 0",
            "    return sum(values) / len(values)",
          ],
          "The empty list has no denominator.",
        ),
      ),
      stage(
        "kiln",
        "Heart of the kiln",
        "Furnace wyrm",
        trace(
          "default",
          "functions-closures-and-decorators",
          "def add(n, bag=[]):\n    bag.append(n)\n    return len(bag)\nadd(2)\nprint(add(3))",
          "2",
          "A mutable default is created once at definition time.",
        ),
        fix(
          "stream",
          "iterators-and-generators",
          'def ores():\n    ___ "iron"\n    yield "gold"',
          "yield",
          "Suspend and resume the generator.",
          "Emit iron before gold without ending the generator.",
        ),
        trace(
          "final",
          mut,
          "a = [[0]] * 3\na[1].append(2)\nprint(sum(map(len, a)))",
          "6",
          "All three slots point to the same inner list.",
        ),
      ),
    ],
  },
];
export const marks = quests.flatMap((q) =>
  q.chapters.flatMap((s) => s.tasks.map((t) => q.language + "/" + t.id)),
);
