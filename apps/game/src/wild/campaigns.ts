export type Language = "javascript" | "sql" | "python";
type Case = [unknown, unknown];
export type Puzzle = {
  id: string;
  lesson: string;
  prompt: string;
  hint: string;
  explanation: string;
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
  prompt: string,
  explanation: string,
): Puzzle {
  return { id, lesson, explanation, snippet, answer, hint, prompt, kind: "trace" };
}
function fix(
  id: string,
  lesson: string,
  snippet: string,
  answer: string,
  hint: string,
  prompt: string,
  explanation: string,
): Puzzle {
  return { id, lesson, explanation, snippet, answer, hint, prompt, kind: "repair" };
}
function order(
  id: string,
  lesson: string,
  prompt: string,
  lines: string[],
  hint: string,
  explanation: string,
): Puzzle {
  return { id, lesson, explanation, prompt, lines, hint, kind: "order" };
}
function pick(
  id: string,
  lesson: string,
  prompt: string,
  choices: string[],
  answer: string,
  hint: string,
  explanation: string,
): Puzzle {
  return { id, lesson, explanation, prompt, choices, answer, hint, kind: "choose" };
}
function code(
  id: string,
  lesson: string,
  prompt: string,
  starter: string,
  cases: Case[],
  hint: string,
  explanation: string,
): Puzzle {
  return { id, lesson, explanation, prompt, starter, cases, hint, kind: "code" };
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
          "Do the multiplication first. Quotes around 2 make it text. With text on one side, + joins the two pieces.",
          "What appears on the console when text and arithmetic meet?",
          "Three times two gives 6. Joining \"2\" and \"6\" prints 26. Removing the quotes would give the number 8.",
        ),
        fix(
          "zero",
          "operators-and-destructuring",
          "const charges = 0;\nconsole.log(charges ___ 5); // should print 0\nconsole.log(null ___ 5);    // should print 5",
          "??",
          "Read the blank as “unless the left side is missing, keep it.” JavaScript spells that check with two question marks. Try them in both lines.",
          "An empty lantern has 0 charges left. If the game has no saved reading, start with 5. Which single operator can you put in both blanks so the first line prints 0 and the second prints 5?",
          "Read ?? as “use the spare value only if the first value is missing.” First replace charges with its value. In 0 ?? 5, zero is a real reading, so JavaScript keeps 0 and skips the 5. In null ?? 5, null means no reading, so JavaScript takes 5. The only two values that trigger ?? are null and undefined. Together they are called nullish. Try 3 ?? 5 next. It keeps 3.",
        ),
        pick(
          "empty",
          "values-and-types",
          "torches is always an array. Which condition runs the warning only when it contains no torches?",
          ["if (!torches)", "if (torches.length === 0)", "if (torches === [])"],
          "if (torches.length === 0)",
          "An array is a list. Even an empty list passes a simple true-or-false check. Which property counts its entries?",
          "An empty list has length 0. A list containing one unlit torch still has length 1. Comparing with [] checks whether two lists are the same object.",
        ),
      ),
      stage(
        "scouts",
        "Scout camp",
        "Moss raider",
        order(
          "path",
          arr,
          "Start with charges such as [3, -1, 0]. Keep positive numbers first, double them, then print [6].",
          [
            "const light = charges",
            ".filter(n => n > 0)",
            ".map(n => n * 2);",
            "console.log(light);",
          ],
          "Start by naming the result. filter keeps entries that pass a test. map changes each surviving entry.",
          "The test n > 0 leaves [3]. Doubling gives [6]. The semicolon ends the calculation, so print light after that line.",
        ),
        trace(
          "slice",
          arr,
          "const x = [3, 7, 9];\nx.slice(1);\nconsole.log(x[0])",
          "3",
          "Index 0 means the first slot. slice makes a new list. Look for a line that saves it back into x.",
          "After asking for part of the list, what is the first number in the original list?",
          "slice(1) produces [7, 9], but that result is discarded. x still holds [3, 7, 9], so x[0] is 3.",
        ),
        code(
          "embers",
          arr,
          "Double each positive number. Return a fresh list in the same order and leave out zero and negatives.",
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
          "Try [-2, 0, 3]. First collect the entries larger than zero. Then replace each survivor with twice its value.",
          "values.filter(n => n > 0).map(n => n * 2) keeps [3] and returns [6]. With no survivors the result is [].",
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
          "Each call to forge makes a separate n. Draw one box for a and another for b. ++n adds one before returning.",
          "Two counters start at 1. After using a twice, what does the first call to b print?",
          "The two calls to a take its box to 3. The box for b still starts at 1 and moves to 2. A function remembering its own surrounding variables is called a closure.",
        ),
        fix(
          "capture",
          scope,
          "for (___ i=0;i<3;i++) {\n  queueMicrotask(() => console.log(i))\n} // 0 1 2",
          "let",
          "The queued functions run after the loop. var would leave all three reading the same final value. A constant would prevent i++.",
          "The three delayed calls should print 0, 1, 2. Which declaration keyword gives each trip through the loop its own changing i?",
          "With let, each function remembers its own iteration’s i. With var they all read 3 when the loop has finished.",
        ),
        trace(
          "shadow",
          scope,
          "let x = 4;\nfunction f(x){ x += 2; return x }\nf(x); console.log(x)",
          "4",
          "Label the x in parentheses as a local name. The call gives it a copy of the number 4.",
          "Does adding 2 inside f change the x printed outside it? Enter the printed number.",
          "The local x becomes 6. The caller ignores that returned number. Its own x stays 4. Reusing a name this way is called shadowing.",
        ),
      ),
      stage(
        "clock",
        "Clockwork watch",
        "Hourglass imp",
        order(
          "tick",
          loop,
          "Order the four printed letters. Which calls run now and which wait?\nconsole.log(\"A\"); setTimeout(()=>console.log(\"B\"),0); Promise.resolve().then(()=>console.log(\"C\")); console.log(\"D\")",
          ["A", "D", "C", "B"],
          "Finish the ordinary statements first. The Promise callback goes into a waiting line called the microtask queue. That line runs before the timer.",
          "A and D print immediately. C runs when the current code finishes. B waits for a later timer turn even with a delay of zero.",
        ),
        pick(
          "async-filter",
          arr,
          "Only 2 is larger than 1. Why does [1,2].filter(async x => x > 1) still keep both numbers?",
          [
            "The callback never runs",
            "Each return value is a truthy Promise",
            "filter waits for both answers",
          ],
          "Each return value is a truthy Promise",
          "filter decides immediately. An async function hands back an object representing a future result, even when the result will be false.",
          "Both Promise objects count as true in a condition. filter never waits for the booleans inside. For this test remove async and only 2 survives.",
        ),
        fix(
          "batch",
          "promises-and-async-await",
          "const items = await Promise.___(requests);",
          "all",
          "A Promise represents a future result. race stops at the first completion, and allSettled waits even after failures.",
          "Wait for all requests and keep results in input order. If any fails, the combined wait must fail immediately. Which method name fits?",
          "Promise.all collects successful values by input position. One rejection rejects the combined Promise. It does not cancel the remaining requests.",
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
          "A Set keeps one copy of a repeated value. Read the quotation marks carefully when comparing the first two entries.",
          "How many different entries does this JavaScript Set store?",
          "The number 1 and text \"1\" are distinct. The next numeric 1 adds nothing, then 2 takes the size to 3.",
        ),
        code(
          "dupes",
          sets,
          "Scan numbers left to right. Return the first number you encounter twice, or null if none repeats.",
          js,
          [
            [[3, 1, 1, 3], 1],
            [[0, 0], 0],
            [[2, 4], null],
            [[], null],
            [[-1, 3, -1], -1],
          ],
          "Keep a Set as a checklist. Before adding each number, ask whether it is already there.",
          "For [4, 2, 2, 4], the second 2 arrives before the second 4. Return 2 immediately. Only return null after reaching the end.",
        ),
        fix(
          "keys",
          sets,
          "const seen = new Set([1]);\nconsole.log(seen.___(1)); // true",
          "has",
          "You want to ask a membership question without adding or removing anything. The name is a three-letter English verb.",
          "Which Set method checks whether 1 is already present and returns true or false?",
          "seen.has(1) gives true because the Set started with 1. seen.has(\"1\") would give false because the text is a different value.",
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
          "The dots copy the list of entries. Each entry still points to the original object. Count how many objects contain a field named n.",
          "After changing a number through b, what number can you read through a?",
          "There is one shared object. Increasing n through b changes 2 to 3. a[0] reads that same object.",
        ),
        order(
          "nested",
          loop,
          "Arrange the animal and sky words in the order printed.\nqueueMicrotask(()=>{console.log(\"owl\");queueMicrotask(()=>console.log(\"sun\"))});",
          ["ash", "owl", "fox", "sun"],
          "Print ordinary statements first. Each queued function waits its turn. New work joins the back of the waiting line.",
          "ash prints right away. owl runs first in the queue and adds sun behind fox. The remaining order is fox, then sun.",
        ),
        trace(
          "vault",
          scope,
          "const make = x => () => x++;\nconst a=make(2); const b=a;\nconsole.log(a()+b()+a());",
          "9",
          "b = a gives the same function a second name. x++ hands back the current number and then increases it.",
          "Three calls use two names. What total gets printed?",
          "One shared counter starts at 2. The calls return 2, 3 and 4. Adding them gives 9.",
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
          "NULL means no known amount. Comparing an unknown amount with = cannot produce a definite yes. Use the special test for missing values.",
          "Which SQL keyword keeps just the rows where the gold amount is missing?",
          "gold IS NULL accepts a missing amount and rejects a known 0. WHERE keeps only rows whose test is true.",
        ),
        trace(
          "count",
          group,
          "WITH t(x) AS (VALUES (2),(NULL),(2)) SELECT COUNT(x) FROM t;",
          "2",
          "Read the rows as 2, missing, 2. Counting a named column skips missing values but keeps repetitions.",
          "There are three rows. How many values does COUNT(x) report?",
          "Each 2 contributes one, so the result is 2. COUNT(*) would count all three rows.",
        ),
        pick(
          "row",
          "tables-and-keys",
          "In standard SQL, which constraint designates the table’s main unique, nonmissing row identifier?",
          ["Foreign key", "Primary key", "Index on a nullable column"],
          "Primary key",
          "Think of a single official ID for each chest. A foreign key refers to another record, and an ordinary index can contain repeats.",
          "A primary key requires unique, non-null keys in standard SQL. For a SQLite chest number, INTEGER PRIMARY KEY gives each stored row an integer ID.",
        ),
      ),
      stage(
        "stairs",
        "Sunken stairs",
        "Silt knight",
        order(
          "clauses",
          sort,
          "Choose up to three chests with known gold, richest first. Break ties by smaller id and show hero and gold.",
          [
            "SELECT hero, gold",
            "FROM loot",
            "WHERE gold IS NOT NULL",
            "ORDER BY gold DESC, id",
            "LIMIT 3;",
          ],
          "Name the result columns and table first. Remove missing amounts before sorting. Apply the row limit last.",
          "SELECT and FROM identify the data. WHERE drops unknown gold. DESC puts larger amounts first and id settles ties. LIMIT 3 keeps the first three rows.",
        ),
        fix(
          "tie",
          sort,
          "SELECT id FROM loot ORDER BY gold DESC, id ___;",
          "ASC",
          "The first direction already sorts gold from high to low. Give the second column the opposite direction.",
          "Two chests have equal gold. Which three-letter SQL direction puts id 2 before id 9?",
          "ASC means ascending, from smaller to larger. ORDER BY gold DESC, id ASC compares IDs only when the gold amounts tie.",
        ),
        trace(
          "skip",
          sort,
          "WITH t(x) AS (VALUES(8),(1),(4))\nSELECT x FROM t ORDER BY x LIMIT 1 OFFSET 1;",
          "4",
          "Write the numbers from smallest to largest. OFFSET counts how many rows to walk past before taking the result.",
          "Which number remains after sorting, skipping one row and taking one row?",
          "The sorted rows are 1, 4, 8. OFFSET 1 skips 1. LIMIT 1 takes 4 and stops.",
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
          "Two chests holding 6 each qualify together. WHERE checks individual chests too early. Look for the filter applied to groups.",
          "Which keyword keeps only heroes whose combined gold is at least 10?",
          "GROUP BY makes one group per hero. HAVING SUM(gold) >= 10 tests 12 for the two chests and keeps their hero.",
        ),
        code(
          "sum",
          group,
          "Each loot row is one chest. Return hero and total gold for each hero with at least 10 in total. Sort names A to Z.",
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
          "Combine rows by hero and add the gold within each group. Check the total after combining, so two amounts of 6 can qualify.",
          "SELECT hero, SUM(gold) FROM loot GROUP BY hero HAVING SUM(gold) >= 10 ORDER BY hero returns one row per qualifying hero. A total of exactly 10 belongs in the result.",
        ),
        trace(
          "distinct",
          group,
          "WITH t(x) AS (VALUES(2),(2),(NULL),(5)) SELECT COUNT(DISTINCT x) FROM t;",
          "2",
          "Cross out the missing entry. Then keep only one copy of each number before counting.",
          "How many different known numbers are in the column?",
          "The two copies of 2 contribute once, NULL contributes nothing, and 5 contributes once. The count is 2.",
        ),
      ),
      stage(
        "aqueduct",
        "The dry aqueduct",
        "Stone mimic",
        pick(
          "left",
          "joins",
          "Start from heroes and attach matching chests. Which join still gives a row to a hero with no chest?",
          ["INNER JOIN", "LEFT JOIN", "CROSS JOIN"],
          "LEFT JOIN",
          "Imagine Ada owns nothing. Keep the table written on the left and fill any missing chest fields with NULL.",
          "A LEFT JOIN preserves Ada with empty chest fields. An INNER JOIN drops her. A CROSS JOIN pairs every hero with every chest.",
        ),
        trace(
          "multiply",
          "joins",
          "Two heroes each own three chests. Each chest has two gems.",
          "12",
          "Draw the chests for one hero. Count one row for each gem in those chests. Then account for both heroes.",
          "Each result row shows one hero, one of their chests and one gem in that chest. How many result rows are there?",
          "Three chests times two gems makes six rows per hero. Two heroes give twelve rows. Joining repeats the hero on every matching row.",
        ),
        fix(
          "empty-join",
          group,
          "SELECT h.id, COUNT(c.___) FROM heroes h LEFT JOIN chests c ON c.hero=h.id GROUP BY h.id;",
          "id",
          "c is the short name for chests. An unmatched hero gets NULL in every c column. Count the column identifying each chest.",
          "Fill in the chest’s primary key column so a hero with no chest gets a count of 0. The table is chests(id, hero).",
          "COUNT(c.id) skips the missing chest ID. COUNT(*) would count the placeholder row and incorrectly report one chest.",
        ),
      ),
      stage(
        "keys",
        "The key room",
        "Iron librarian",
        order(
          "rank",
          "window-functions",
          "Number heroes from 1 inside each guild, richest first. Use smaller IDs to settle ties.",
          [
            "SELECT hero, ROW_NUMBER() OVER (",
            "PARTITION BY guild",
            "ORDER BY gold DESC, id",
            ") AS pos FROM heroes;",
          ],
          "Open the numbering expression, name the groups where numbering restarts, then specify the order within each group.",
          "ROW_NUMBER assigns positions. PARTITION BY guild starts over for each guild. ORDER BY gold DESC, id puts richer heroes first and breaks ties before the closing parenthesis.",
        ),
        code(
          "richest",
          sort,
          "From loot(id, hero, gold), return one column, id, for the richest known chest. Prefer the smallest unique id on ties. Return no rows if all gold is missing.",
          "SELECT id\nFROM loot\n",
          [
            [sqlFixture("(4,\'A\',5),(2,\'B\',5),(1,\'C\',1)"), [[2]]],
            [sqlFixture("(3,\'Z\',NULL)"), []],
            [sqlFixture(""), []],
            [sqlFixture("(7,\'Z\',-2),(8,\'B\',0)"), [[8]]],
          ],
          "Exclude missing gold first. Sort the biggest amount first and the smallest id first within a tie. Take one row.",
          "SELECT id FROM loot WHERE gold IS NOT NULL ORDER BY gold DESC, id ASC LIMIT 1 returns the winning ID. Filtering first prevents an all-missing table from producing a winner.",
        ),
        trace(
          "dense",
          "window-functions",
          "Scores in descending order: 90, 90, 70, 40.",
          "2",
          "Count different scores above 70. Players with equal scores share one position and leave no gap.",
          "Two players share first place. What position does DENSE_RANK give the player with 70?",
          "Only 90 is higher. Both 90s are rank 1, then 70 is rank 2 and 40 is rank 3. Ordinary RANK would put 70 third.",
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
          "Imagine each table contains only 7. You want two rows back. Plain UNION removes repeated rows.",
          "Which word after UNION keeps both copies when the same id appears in both tables?",
          "UNION ALL stacks both results without removing duplicates. Two input rows containing 7 therefore produce two output rows.",
        ),
        pick(
          "rollback",
          "transactions-and-isolation",
          "A transfer took gold from one purse but failed to pay the other. Which command abandons the changes in the still-open transaction?",
          ["COMMIT", "ROLLBACK", "SELECT DISTINCT"],
          "ROLLBACK",
          "A transaction groups changes so they can be accepted or discarded together. COMMIT would keep the debit.",
          "ROLLBACK discards the uncommitted debit. The first balance returns to its value before the transaction.",
        ),
        trace(
          "null-trap",
          nulls,
          "WITH t(x) AS (VALUES(1),(2),(3)) SELECT COUNT(*) FROM t WHERE x NOT IN (2,NULL);",
          "0",
          "For each x, ask whether it differs from 2 AND differs from NULL. A comparison with NULL is unknown. WHERE needs a definite true.",
          "How many rows survive NOT IN when the exclusion list contains a missing value?",
          "2 fails the first test. For 1 and 3 the second test remains unknown. No row passes, so COUNT(*) returns 0.",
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
          "The quotes make 7 text. Try reading \"ha\" * 2 aloud before applying the same rule here.",
          "What appears when Python multiplies a piece of text by 2?",
          "Text times an integer repeats the text. Two copies of \"7\" produce 77. Without quotes the multiplication would give 14.",
        ),
        fix(
          "range",
          lists,
          "for n in range(1, ___):\n    print(n) # 1, 2, 3",
          "4",
          "The first number in range is included. The second is the first number you want to leave out.",
          "The loop should print 1, 2 and 3, then stop. Which whole number belongs in the blank?",
          "range(1, 4) visits 1, 2 and 3. A stop of 3 would finish after printing 2.",
        ),
        pick(
          "truth",
          "decisions-and-indentation",
          "Which choice makes Python skip the body of an if statement?",
          ['"False"', "[0]", "[]"],
          "[]",
          "Look at whether the text or list contains anything. A list with a zero inside still has one item.",
          "[] is empty, so it counts as false. The word \"False\" has five characters and [0] contains one number. Both count as true.",
        ),
      ),
      stage(
        "bellows",
        "Broken bellows",
        "Ash raider",
        order(
          "total",
          lists,
          "Add the numbers in values and print just the final total, including 0 for an empty list.",
          ["total = 0", "for n in values:", "    total += n", "print(total)"],
          "Start a running count before the loop. An indented line repeats for each item. The line that prints should run only once.",
          "Set total to 0, then add each n inside the loop. For [2, 3] the running total becomes 2 and then 5. Printing outside shows only 5.",
        ),
        trace(
          "last",
          slice,
          "print([4, 7, 9][-2])",
          "7",
          "A negative position counts from the right. The last entry is at -1. Move one more place left.",
          "Which number does the negative position select?",
          "9 is at -1, 7 is at -2 and 4 is at -3. The selected value is 7.",
        ),
        code(
          "fuel",
          lists,
          "Return the sum of all even integers, including negative ones. Return 0 if none qualify.",
          py,
          [
            [[1, 4, 6], 10],
            [[], 0],
            [[-8, 0, 3], -8],
            [[7, 7], 0],
          ],
          "An even number divides by 2 with no remainder. The % symbol gives the remainder. Start the total at zero.",
          "return sum(n for n in values if n % 2 == 0) includes -4 and 2 from [-4, 1, 2], producing -2. Testing n > 0 would lose the negative contribution.",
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
          "Assignment gives the list another name. append changes the list itself. Draw both names pointing at the same box.",
          "After adding an item through b, how many entries can a see?",
          "The list changes from [1] to [1, 2]. Both names see those two entries, so len(a) gives 2.",
        ),
        fix(
          "copy",
          slice,
          "ores = [1, 2]\ncopy = ores[___]",
          ":",
          "A slice is written start:stop inside brackets. Leave out both numbers to include every entry.",
          "Which single punctuation mark copies the whole list into a new outer list?",
          "ores[:] creates a new list containing 1 and 2. Adding an entry to the copy leaves ores alone. Nested objects would still be shared.",
        ),
        trace(
          "step",
          slice,
          'print("embers"[1::2])',
          "mes",
          "Positions begin at zero. The first 1 gives the starting position, the empty middle means go to the end, and 2 is the step.",
          "Which letters are printed when you take every second character starting at position 1?",
          "The letters at positions 1, 3 and 5 are m, e and s. Joining them gives mes.",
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
          "A dictionary pairs names with values. Square brackets raise an error for a missing name. Look for the lookup method with a second argument for a fallback.",
          "stock is a dictionary of ore counts. Which method reads ruby and returns 0 if that name is absent?",
          "stock.get(\"ruby\", 0) reads the existing count if present. Otherwise it gives 0 and leaves the dictionary unchanged.",
        ),
        trace(
          "overwrite",
          dict,
          'd = {"a": 1, "b": 2}\nd["a"] = 7\nprint(len(d))',
          "2",
          "Count the labels on the left of the colons. Assigning to an existing label replaces its value.",
          "After updating the value under a, how many different keys are stored?",
          "The keys remain a and b. The value for a changes from 1 to 7. len counts keys, so the answer stays 2.",
        ),
        pick(
          "exception",
          "tracebacks-and-debugging",
          "Which error does Python raise when you look up \"ore\" in an empty dictionary using square brackets?",
          ["IndexError", "KeyError", "TypeError"],
          "KeyError",
          "A dictionary looks up a name called a key. A list looks up a numbered position called an index.",
          "The key \"ore\" is absent, so the lookup raises KeyError. IndexError would fit a list position outside the list.",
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
          "key=len compares the number of letters. Equal lengths keep their earlier order. Position 1 is the second slot.",
          "Which ore is second after sorting the names by length?",
          "tin and ore each have three letters, followed by iron with four. tin came first, so the order is tin, ore, iron. The second item is ore.",
        ),
        code(
          "unique",
          dict,
          "Return each ore name once, in the order it first appeared.",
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
          "Walk left to right. Keep a list for the result and a separate record of which names you have already added.",
          "return list(dict.fromkeys(values)) uses each name as a dictionary key. Repeating a key keeps its original position. For tin, iron, tin the result is tin, iron.",
        ),
        order(
          "guard",
          "functions-from-scratch",
          "Define average so an empty list returns 0 and other lists return their sum divided by their length.",
          [
            "def average(values):",
            "    if not values:",
            "        return 0",
            "    return sum(values) / len(values)",
          ],
          "Start the function, then check for an empty list. The more deeply indented return belongs to that check.",
          "The empty case exits before division can use zero as the divisor. Other inputs skip that return. For [2, 4] the last line gives 6 divided by 2.",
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
          "Python creates the default list when it defines the function. Draw one list and trace both calls against it.",
          "No list is supplied to either call. What length does the second call print?",
          "The first call leaves [2] in the shared list. The next appends 3, so [2, 3] has length 2. Creating a fresh list inside each call would give 1.",
        ),
        fix(
          "stream",
          "iterators-and-generators",
          'def ores():\n    ___ "iron"\n    yield "gold"',
          "yield",
          "A generator produces one item at a time. return would end the function. Look at how the second metal is sent out.",
          "Which keyword sends out iron, pauses, and lets the next request continue to gold?",
          "yield gives the caller iron and saves the stopping point. Asking for another item resumes the function and yields gold.",
        ),
        trace(
          "final",
          mut,
          "a = [[0]] * 3\na[1].append(2)\nprint(sum(map(len, a)))",
          "6",
          "Multiplying the outer list repeats references to one inner list. Draw the three arrows and change the shared list once.",
          "After one append, what is the sum of the lengths of all three inner lists?",
          "The shared list becomes [0, 2]. Each of the three positions now reports length 2. Adding 2 + 2 + 2 gives 6.",
        ),
      ),
    ],
  },
];
export const marks = quests.flatMap((q) =>
  q.chapters.flatMap((s) => s.tasks.map((t) => q.language + "/" + t.id)),
);
