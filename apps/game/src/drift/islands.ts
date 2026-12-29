import type { Hunt } from "./hunts.ts";

export type Lesson = {
  id: string;
  island: string;
  name: string;
  weapon: string;
  relic: string;
  title: string;
  reading: string;
  intro: string;
  rule: string;
  steps: [number | null, string, string][];
  task: string;
  hint: string;
  lesson: string;
  starter: string;
  example: string;
  cases: Hunt["cases"];
  scouts: Hunt["scouts"];
  finale: Hunt["finale"];
  patrol: string[];
  counter: 0 | 1 | 2 | 3;
  stance: number;
  tactic: string;
  life: number;
  ending: string;
};

// The numeric inputs model each station's local rules. They aren't IDs or save keys.
export const islands: Lesson[] = [
  {
    id: "silk",
    stance: 4,
    tactic: "After you guard, Silk slips behind the next frame.",
    island: "loom",
    name: "Silk, the Split Screen",
    weapon: "Stitch",
    relic: "Thread of dawn",
    counter: 0,
    life: 32,
    title: "Update a screen in order",
    reading: "react/state-and-rendering#add-two-portions-in-one-click",
    intro:
      "Silk traps the harbor in an old frame. Stitch pierces the armor by applying every change to the count on screen.",
    rule: "State is the value a screen remembers. Start at zero. Add each change to the latest count and stop at zero if it would go below.",
    steps: [
      [2, "2", "Two flags go up. The screen remembers 2."],
      [-3, "0", "Only two can come down. Stop at zero."],
      [
        1,
        "1",
        "Raise one flag from zero. Adding everything first would give the wrong answer.",
      ],
    ],
    task: "Return the count after every change. Start at 0 and never show fewer than 0 flags.",
    hint: "Math.max(0, count + n) keeps the larger number. Save that result before the next change.",
    lesson: "array-method-selection",
    starter:
      "  let count = 0;\n  const shots = [];\n  for (const n of values) {\n    count = Math.max(0, ___);\n    shots.push(count);\n  }\n  return shots;",
    example:
      "let count = 0;\nfor (const change of [2, -3, 1]) {\n  count = Math.max(0, count + change);\n}",
    cases: [
      [[], []],
      [[-1], [0]],
      [
        [2, -3, 1],
        [2, 0, 1],
      ],
      [
        [2, 1, -1],
        [2, 3, 2],
      ],
    ],
    patrol: ["Loom beetle", "Shuttle finch", "Frame thief"],
    scouts: [
      [
        "The screen shows 3. Two changes each add 1 to the latest count. What appears?",
        ["4", "5", "3"],
        1,
        "The first update makes 4 and the second starts from 4.",
      ],
      [
        "A single flag comes down from zero. What stays on screen?",
        ["−1", "1", "0"],
        2,
        "The lower limit is zero.",
      ],
      [
        "Both buttons replace the count with the same saved value 4. What remains?",
        ["4", "8", "5"],
        0,
        "Replacing the value twice writes 4 twice. Neither write adds to it.",
      ],
    ],
    finale: [
      "From 0 apply −2, +4, −1. What counts did the crowd see?",
      ["0, 4, 3", "−2, 2, 1", "0, 2, 1"],
      0,
      "The first update stops at 0, so the next starts from 0 and reaches 4. One flag falls.",
    ],
    ending:
      "The screens agree. The child in the weave steps out and hands you the first unbroken thread.",
  },
  {
    id: "mneme",
    stance: 5,
    tactic: "Every third turn, Mneme tries to drain health.",
    island: "memory",
    name: "Mneme, the Forgetting Wood",
    weapon: "Recall",
    relic: "Resin clock",
    counter: 1,
    life: 37,
    title: "Expire stale copies",
    reading: "caching/ttl-and-invalidation#how-it-works",
    intro:
      "Mneme hides behind old copies of patient records. Recall follows the real one by throwing away expired copies.",
    rule: "A cache keeps a copy for faster reading. These copies last three minutes. The numbers are ages in minutes. At age 3 the copy expires.",
    steps: [
      [1, "[1]", "One minute old is still fresh. Keep it."],
      [3, "[1]", "Three minutes have passed. Fetch a new copy instead."],
      [0, "[1, 0]", "Zero is a brand new copy. Keep it."],
    ],
    task: "Keep only ages under 3, including zero. Ages are nonnegative.",
    hint: "Use age < 3. Checking only whether age is nonzero discards the freshest copy.",
    lesson: "array-method-selection",
    starter: "  return values.filter(age => ___);",
    example: "const fresh = [1, 3, 0].filter(age => age < 3);",
    cases: [
      [[], []],
      [[3, 5], []],
      [
        [1, 3, 0],
        [1, 0],
      ],
      [
        [2, 2],
        [2, 2],
      ],
    ],
    patrol: ["Sap moth", "Clock louse", "Pine echo"],
    scouts: [
      [
        "A cached name is two minutes old. The lifetime is three. Use it?",
        ["Yes", "No"],
        0,
        "Two is below three.",
      ],
      [
        "At which age does a three-minute copy first expire?",
        ["4", "2", "3"],
        2,
        "The copy expires exactly at its limit.",
      ],
      [
        "A medic corrects a name now. How can the next reader see the correction immediately?",
        [
          "Wait three minutes",
          "Discard the old copy and fetch again",
          "Keep the old copy",
        ],
        1,
        "Removing a stale copy early is called invalidation.",
      ],
    ],
    finale: [
      "A copy was saved at minute 6 with a lifetime of 3. Read at minutes 8, 9 and 10. An expired read saves a new copy immediately. When do you fetch?",
      ["8 and 9", "9 only", "9 and 10"],
      1,
      "At minute 8 the age is 2. Minute 9 refreshes the copy, making it only a minute old at 10.",
    ],
    ending:
      "The pines speak the corrected names. Iona finds a patient she thought she had lost.",
  },
  {
    id: "warden",
    stance: 6,
    tactic: "Warden parries after seeing a coded weapon.",
    island: "oath",
    name: "Warden, the Borrowed Badge",
    weapon: "Passkey",
    relic: "Witness seal",
    counter: 2,
    life: 42,
    title: "Check permission for each action",
    reading: "auth-concepts/rbac#how-it-works",
    intro:
      "Warden steals power from borrowed badges. Passkey stops the siphon by allowing only the two roles assigned to the lift.",
    rule: "A role groups permissions. On this lift, medic (1) and pilot (3) may travel. A larger badge number never grants extra rights.",
    steps: [
      [3, "[3]", "Pilot is on the list. Let the pilot ride."],
      [2, "[3]", "Badge 2 belongs to a clerk. Skip it."],
      [1, "[3, 1]", "Medics can ride as well."],
    ],
    task: "Keep only badges equal to 1 or 3. Preserve their order and repeated visits.",
    hint: "Use badge === 1 || badge === 3. The two bars mean either comparison can succeed.",
    lesson: "operators-and-destructuring",
    starter: "  return values.filter(badge => badge === 1 || ___);",
    example: "const allowed = new Set([1, 3]);\nallowed.has(2); // false",
    cases: [
      [[], []],
      [[0, 2, 4], []],
      [
        [3, 2, 1],
        [3, 1],
      ],
      [
        [1, 1],
        [1, 1],
      ],
    ],
    patrol: ["Badge mimic", "Lift spider", "Glass clerk"],
    scouts: [
      [
        "A visitor shows badge 4. Is it on the lift list?",
        ["Yes", "No"],
        1,
        "Only 1 and 3 are listed.",
      ],
      [
        "The desk knows a clerk’s name. Can the clerk ride?",
        ["Yes", "Only at night", "No"],
        2,
        "Knowing who someone is does not give their role lift access.",
      ],
      [
        "Which check lets both pilots and medics ride?",
        ["1 or 3", "1 and 3", "Above 1"],
        0,
        "Each badge carries one role. Either approved role works.",
      ],
    ],
    finale: [
      "The lift now requires an approved role AND an active pass. Who rides?",
      [
        "Medic with expired pass",
        "Clerk with active pass",
        "Pilot with active pass",
      ],
      2,
      "The pilot passes both checks. Each other visitor fails one.",
    ],
    ending:
      "Iona pins the seal over the word DISGRACED. The lift goes down for the first time in years.",
  },
  {
    id: "sluice",
    stance: 7,
    tactic: "Sluice siphons after a basic bolt.",
    island: "gate",
    name: "Sluice, the Double Toll",
    weapon: "Receipt",
    relic: "Salt token",
    counter: 0,
    life: 44,
    title: "Recognize a retried request",
    reading: "system-design/idempotency-and-rate-limiting#how-it-works",
    intro:
      "Sluice adds armor every time a courier pays twice. Receipt breaks the shell by identifying requests that already ran.",
    rule: "A request number identifies one payment. Keep the first payment. For each number seen again, fire a shot to cancel that extra charge.",
    steps: [
      [2, "[]", "Record payment 2. It is new."],
      [1, "[]", "Record payment 1 as well."],
      [
        2,
        "[2]",
        "The reply was lost, so payment 2 arrived again. Cancel the extra charge.",
      ],
    ],
    task: "Return only repeated request numbers. Include each occurrence after the first.",
    hint: "Check seen.has(n) before adding n to seen. The third occurrence is also a retry.",
    lesson: "collections-and-immutability",
    starter:
      "  const seen = new Set(), shots = [];\n  for (const n of values) {\n    if (___) shots.push(n);\n    seen.add(n);\n  }\n  return shots;",
    example: "const seen = new Set([2, 1]);\nseen.has(2); // true",
    cases: [
      [[], []],
      [[1, 2], []],
      [[2, 1, 2], [2]],
      [
        [3, 3, 3],
        [3, 3],
      ],
    ],
    patrol: ["Coin crab", "Salt runner", "Toll collector"],
    scouts: [
      [
        "Requests 4 and 4 pay how many times?",
        ["2", "1", "0"],
        1,
        "The second 4 repeats the first payment.",
      ],
      [
        "Two different purchases cost the same. What distinguishes them?",
        ["Price", "Time of day", "Request number"],
        2,
        "A new purchase gets its own number.",
      ],
      [
        "A payment succeeds but its reply is lost. What number should the retry use?",
        ["Original", "New"],
        0,
        "Reusing the number lets the station recognize the retry.",
      ],
    ],
    finale: [
      "Numbers 1, 2, 1, 1, 2 reach the gate. Which extra payments are canceled, in order?",
      ["1, 2", "1, 1, 2", "1, 2, 1"],
      1,
      "The first two are new. Both later 1s and the last 2 are retries.",
    ],
    ending:
      "The ferryman counts the coins once. The second line of ghost barges disappears.",
  },
  {
    id: "fossil",
    stance: 8,
    tactic: "At half health, Fossil trades its charge for armor.",
    island: "vault",
    name: "Fossil, the Unfinished Ledger",
    weapon: "Rollback",
    relic: "Bone ledger",
    counter: 3,
    life: 48,
    title: "Undo a failed transaction",
    reading: "drizzle-orm/drizzle-transactions#rollback",
    intro:
      "Fossil charges a crushing blow while copying half-written records. Rollback cancels the blow by rejecting broken batches.",
    rule: "A transaction makes a group of changes together. These numbers are deposits. A negative number means failure, so discard the whole batch even if earlier entries looked valid.",
    steps: [
      [2, "2", "Hold 2 in the pending total."],
      [4, "6", "Hold another 4. Nothing is permanent yet."],
      [-1, "[]", "The last write failed. Discard all six pending units."],
    ],
    task: "Return [] for an empty or failed batch. Otherwise return the total inside a list, even when it is zero.",
    hint: "Stop immediately on n < 0. Only return [total] after the whole batch passes.",
    lesson: "array-method-selection",
    starter:
      "  if (!values.length) return [];\n  let total = 0;\n  for (const n of values) {\n    if (___) return [];\n    total += n;\n  }\n  return [total];",
    example:
      "const batch = [2, 4, -1];\nbatch.some(n => n < 0); // true, roll back",
    cases: [
      [[], []],
      [[0], [0]],
      [[2, 4, -1], []],
      [[2, 1, 3], [6]],
    ],
    patrol: ["Ledger worm", "Vault bat", "Ivory scribe"],
    scouts: [
      [
        "Two deposits of 2 and 3 succeed. What is saved?",
        ["5", "3", "0"],
        0,
        "Both deposits become permanent together.",
      ],
      [
        "The second write fails. How many writes in this batch survive?",
        ["One", "None"],
        1,
        "Rollback removes all pending changes in this batch.",
      ],
      [
        "Is a zero deposit a failure here?",
        ["Yes", "No"],
        1,
        "Only a negative value signals failure.",
      ],
    ],
    finale: [
      "The account starts at 5. Batch [3, 2] succeeds. A separate batch [4, −1] fails. What balance remains?",
      ["5", "14", "10"],
      2,
      "The first batch commits 5 more. The second rolls back only its own changes.",
    ],
    ending:
      "The duplicate crew fades from the vault. Your names remain in the ledger exactly once.",
  },
  {
    id: "winch",
    stance: 9,
    tactic: "Winch winds up two turns after you guard.",
    island: "ruin",
    name: "Winch, the Backward Crane",
    weapon: "Unload",
    relic: "Orchard hook",
    counter: 1,
    life: 38,
    title: "Undo from the top of a stack",
    reading:
      "programming-fundamentals/arrays-lists-stacks-and-queues#how-it-works",
    intro:
      "Winch dodges through a tower of crates. Unload follows the crane by predicting which crates it can reach first.",
    rule: "A stack gives you the last item placed on it first. Load from left to right. The crane can lift at most two crates per turn.",
    steps: [
      [1, "[1]", "With one crate, 1 is the only possible lift."],
      [3, "[3, 1]", "Crate 3 rests on 1. Lift 3 first."],
      [2, "[2, 3]", "Crate 2 is on top now. Crate 1 must wait."],
    ],
    task: "Return the last two crates, newest first. For fewer than two, return only what exists.",
    hint: "slice(-2) copies up to two entries from the end. Reverse that copy.",
    lesson: "collections-and-immutability",
    starter: "  const top = values.slice(___);\n  return top.reverse();",
    example:
      "const crates = [1, 3, 2];\ncrates.pop(); // 2\ncrates.pop(); // 3",
    cases: [
      [[], []],
      [[2], [2]],
      [
        [1, 3, 2],
        [2, 3],
      ],
      [
        [4, 1, 2, 4],
        [4, 2],
      ],
    ],
    patrol: ["Hook gull", "Rust mite", "Pulley rat"],
    scouts: [
      [
        "Load 4 then 1. What is on top?",
        ["4", "1"],
        1,
        "The last crate loaded is on top.",
      ],
      [
        "Remove the top from [2, 5, 1]. What remains?",
        ["2, 5", "5, 1", "2, 1"],
        0,
        "Remove 1 from the end.",
      ],
      [
        "A stack has one crate. How many can a two-crate crane lift?",
        ["2", "0", "1"],
        2,
        "Capacity is a limit, not a requirement.",
      ],
    ],
    finale: [
      "Load 2, 4, 1. Lift one, then load 3. What are the next two lifts?",
      ["1, 3", "3, 4", "4, 2"],
      1,
      "Removing 1 leaves [2, 4]. Adding 3 puts it above 4.",
    ],
    ending:
      "A final crate swings down. Its shipping label points to a harbor beneath the orchard.",
  },
  {
    id: "surge",
    stance: 10,
    tactic: "Surge raises armor after you guard.",
    island: "arc",
    name: "Surge, the Overloaded Relay",
    weapon: "Dispatch",
    relic: "Copper fuse",
    counter: 3,
    life: 43,
    title: "Drain a queue fairly",
    reading: "system-design/queues-and-events#how-it-works",
    intro:
      "Every arcade cabinet fires at once. Dispatch interrupts Surge’s charged blow by sending work to two free machines.",
    rule: "In this queue the first job to arrive goes first. The numbers identify jobs, not their priority. Take two from the front and leave later jobs waiting.",
    steps: [
      [4, "[4]", "The first machine accepts job 4."],
      [1, "[4, 1]", "The second machine takes job 1 next."],
      [2, "[4, 1]", "Both machines are busy. Job 2 waits."],
    ],
    task: "Return up to two jobs from the front, in arrival order.",
    hint: "slice starts at the first index and stops just before the second. Index 0 is the first job.",
    lesson: "collections-and-immutability",
    starter: "  return values.slice(0, ___);",
    example: "const line = [4, 1, 2];\nline.shift(); // 4\nline.shift(); // 1",
    cases: [
      [[], []],
      [[1], [1]],
      [
        [4, 1, 2],
        [4, 1],
      ],
      [
        [2, 2, 3, 1],
        [2, 2],
      ],
    ],
    patrol: ["Fuse tick", "Arc eel", "Relay imp"],
    scouts: [
      [
        "Job 8 arrives before 2. Who starts first?",
        ["2", "8"],
        1,
        "The queue serves arrival order.",
      ],
      [
        "Five jobs wait. Two machines each take one. How many still wait?",
        ["3", "2", "5"],
        0,
        "Two start and three remain.",
      ],
      [
        "A new job reaches a busy queue. Where does it join?",
        ["Front", "Middle", "Back"],
        2,
        "Earlier arrivals keep their place.",
      ],
    ],
    finale: [
      "Start with [4, 1, 2]. Dispatch two, then receive 5 and 3. Which jobs start next?",
      ["5, 3", "2, 5", "1, 2"],
      1,
      "Job 2 was waiting before 5 and 3 arrived.",
    ],
    ending:
      "The cabinets start in order. The last screen plays a recording from Rook’s sister.",
  },
  {
    id: "folio",
    stance: 11,
    tactic: "Folio prepares a parry on even turns.",
    island: "press",
    name: "Folio, the Errant Printer",
    weapon: "Typeset",
    relic: "Sea plate",
    counter: 0,
    life: 36,
    title: "Filter before transforming",
    reading: "javascript/implementing-map-filter-and-find#design-and-behavior",
    intro:
      "Folio binds blank pages into armor. Typeset breaks the binding by skipping blanks before stamping page numbers.",
    rule: "Filtering decides what survives. Mapping changes each survivor. Remove zeros first, then add 1 to each remaining page number.",
    steps: [
      [0, "[]", "Zero is a blank. Discard it before numbering."],
      [2, "[3]", "Page 2 gets the next stamp, 3."],
      [1, "[3, 2]", "Page 1 becomes 2. Keep the original order."],
    ],
    task: "Remove zeros and add 1 to every survivor. The press sends nonnegative numbers.",
    hint: "filter keeps a page when n !== 0. map should return n + 1.",
    lesson: "array-method-selection",
    starter: "  return values.filter(n => ___).map(n => ___);",
    example:
      "const pages = [0, 2, 1];\nconst printed = pages.filter(n => n !== 0);\n// [2, 1] before stamping",
    cases: [
      [[], []],
      [[0], []],
      [
        [0, 2, 1],
        [3, 2],
      ],
      [
        [3, 3],
        [4, 4],
      ],
    ],
    patrol: ["Paper wasp", "Ink flea", "Stamp crow"],
    scouts: [
      [
        "Which step drops blanks?",
        ["Filter", "Map"],
        0,
        "Filtering selects the pages to keep.",
      ],
      [
        "What stamp does page 4 receive?",
        ["4", "3", "5"],
        2,
        "Add one after filtering.",
      ],
      [
        "You stamp 0 before checking for blanks. What survives by mistake?",
        ["0", "1"],
        1,
        "The blank became 1, so the zero check misses it.",
      ],
    ],
    finale: [
      "The faulty press adds 1 before removing zeros from [0, 1, 0, 2]. How many extra pages does it print?",
      ["1", "2", "4"],
      1,
      "Both zeros become 1. All four pages print instead of two.",
    ],
    ending:
      "A fresh page rolls out. The coastline on it moves in time with the waves.",
  },
  {
    id: "glyph",
    stance: 12,
    tactic: "Glyph charges when you guard.",
    island: "lens",
    name: "Glyph, the Crooked Reflection",
    weapon: "Balance",
    relic: "Closing bracket",
    counter: 2,
    life: 48,
    title: "Match opening and closing marks",
    reading:
      "programming-fundamentals/arrays-lists-stacks-and-queues#how-it-works",
    intro:
      "Glyph feeds on broken inscriptions. Balance stops the siphon by checking that every closing mark has an opening partner.",
    rule: "A 1 opens a pair and −1 closes one. Track the number still open. A close at zero is an immediate failure, even if a later open would cancel it.",
    steps: [
      [1, "1", "Open one pair."],
      [1, "2", "Open a second pair inside it."],
      [-1, "1", "Close the inner pair. One remains."],
      [-1, "0", "The last pair closes. The inscription is complete."],
    ],
    task: "Return [1] for a balanced sequence, including an empty one. Return [] for an early close or leftover opens.",
    hint: "After adding each number, reject depth < 0. At the end require depth === 0.",
    lesson: "operators-and-destructuring",
    starter:
      "  let depth = 0;\n  for (const n of values) {\n    depth += n;\n    if (___) return [];\n  }\n  return ___ ? [1] : [];",
    example: "let open = 0;\nopen += 1; // (\nopen -= 1; // )",
    cases: [
      [[], [1]],
      [[1], []],
      [[1, 1, -1, -1], [1]],
      [[-1, 1], []],
    ],
    patrol: ["Reed snake", "Mirror toad", "Bracket fly"],
    scouts: [
      [
        "Two opens, one close. How many remain open?",
        ["0", "1", "3"],
        1,
        "The close matches only one open.",
      ],
      [
        "Can a sequence start with a close?",
        ["Yes", "No"],
        1,
        "There is nothing to close.",
      ],
      [
        "What final count is required?",
        ["0", "1", "Any positive count"],
        0,
        "Every open needs a partner.",
      ],
    ],
    finale: [
      "All three sequences sum to zero. Which one fails while you read it?",
      ["1, −1, 1, −1", "1, 1, −1, −1", "1, −1, −1, 1"],
      2,
      "The third mark closes a pair at depth zero. The later open is too late.",
    ],
    ending:
      "Your reflection switches the parcel to the correct hand. A path opens between the reeds.",
  },
  {
    id: "indexer",
    stance: 13,
    tactic: "Indexer switches to armor after a coded attack.",
    island: "reader",
    name: "Indexer, the Endless Shelf",
    weapon: "Bookmark",
    relic: "Last folio",
    counter: 1,
    life: 39,
    title: "Resume after a bookmark",
    reading: "drizzle-orm/drizzle-pagination#pattern",
    intro:
      "Indexer dodges between pages you already read. Bookmark catches it by resuming after the last page shown.",
    rule: "The shelf is sorted by unique page numbers. Your bookmark is 2. Skip through 2, then show the next two available pages. Gaps are fine.",
    steps: [
      [2, "[]", "Page 2 is the bookmark itself. Skip it."],
      [4, "[4]", "The next available page is 4. A missing 3 is fine."],
      [5, "[4, 5]", "Fill the second space with 5."],
      [7, "[4, 5]", "The page is full. Leave 7 for later."],
    ],
    task: "From increasing page numbers, return the first two greater than 2, or fewer if the shelf ends.",
    hint: "Use n > 2 before slice(0, 2). Filtering first keeps the bookmark out of your two slots.",
    lesson: "array-method-selection",
    starter: "  return values.filter(n => ___).slice(0, ___);",
    example: "const unread = [2, 4, 5, 7].filter(n => n > 2);\n// [4, 5, 7]",
    cases: [
      [[], []],
      [[1, 2], []],
      [
        [2, 4, 5, 7],
        [4, 5],
      ],
      [[3], [3]],
    ],
    patrol: ["Paper eel", "Spine moth", "Shelf owl"],
    scouts: [
      [
        "Should page 2 appear again after bookmark 2?",
        ["Yes", "No"],
        1,
        "The bookmark marks the last page already read.",
      ],
      [
        "The shelf is 1, 2, 6. Which page follows 2?",
        ["3", "2", "6"],
        2,
        "Use the next existing page.",
      ],
      [
        "You just read 4 and 8. What is the new bookmark?",
        ["8", "4", "2"],
        0,
        "Record the last item displayed.",
      ],
    ],
    finale: [
      "After bookmark 2, take two pages from [1, 3, 6, 7, 9]. Page 4 is then inserted. What does the next request after the new bookmark return?",
      ["4, 6", "7, 9", "6, 7"],
      1,
      "The first page ends at 6. Inserting 4 behind that bookmark cannot move it.",
    ],
    ending:
      "The waterfall of pages stops. You tear out the prediction of your death and fold it into a boat.",
  },
  {
    id: "carbon",
    stance: 14,
    tactic: "Below 16 courier health, Carbon tries to siphon.",
    island: "ink",
    name: "Carbon, the Black Tide",
    weapon: "Crest",
    relic: "Obsidian nib",
    counter: 3,
    life: 46,
    title: "Keep a running maximum",
    reading: "drizzle-orm/drizzle-grouping-and-aggregates#aggregate-choice",
    intro:
      "Carbon builds a wave from every ink sample. Crest interrupts the charge by measuring the highest reading without storing them all.",
    rule: "An aggregate summarizes many readings in one number. Start with the first sample. Replace it only when a higher reading arrives. Negative readings count.",
    steps: [
      [
        -3,
        "−3",
        "The first sample is below sea level. Starting at zero would invent a reading.",
      ],
      [-1, "−1", "Minus one is higher than minus three."],
      [-2, "−1", "The tide falls. The highest reading stays at minus one."],
    ],
    task: "Return the largest reading inside a list. Return [] if there are no samples.",
    hint: "Initialize best from values[0] after the empty check. Compare n > best.",
    lesson: "array-method-selection",
    starter:
      "  if (!values.length) return [];\n  let best = values[0];\n  for (const n of values) if (___) best = n;\n  return [best];",
    example: "let peak = -3;\npeak = Math.max(peak, -1); // -1",
    cases: [
      [[], []],
      [[0], [0]],
      [[-3, -1, -2], [-1]],
      [[1, 4, 4, 2], [4]],
    ],
    patrol: ["Ink skater", "Ash kite", "Tide leech"],
    scouts: [
      ["Which is higher?", ["−5", "−2"], 1, "Minus two is closer to zero."],
      [
        "The peak is 6. A 2 arrives. What is the new peak?",
        ["2", "8", "6"],
        2,
        "Only a higher sample replaces the peak.",
      ],
      [
        "No samples arrived. What should Crest return?",
        ["[]", "[0]"],
        0,
        "Zero would claim a measured height.",
      ],
    ],
    finale: [
      "One sensor reports a peak of −4 and another reports −2. A third is offline. What is the combined peak?",
      ["0", "−2", "−6"],
      1,
      "Ignore the missing sensor. The highest real sample is −2.",
    ],
    ending:
      "The ink sinks below the rim. Iona’s confession is legible at last.",
  },
  {
    id: "halo",
    stance: 15,
    tactic: "At 20 health or less, Halo starts dodging.",
    island: "glass",
    name: "Halo, the Borrowed Light",
    weapon: "Refraction",
    relic: "Clear pane",
    counter: 0,
    life: 41,
    title: "Pass values into a component",
    reading: "react/components-and-props#how-it-works",
    intro:
      "Halo armors itself with identical windows. Refraction cracks the shell by giving each window its own brightness.",
    rule: "A component is a reusable piece of a screen. Its inputs are called props. In this puzzle, null marks a missing brightness. A missing value uses 2. An explicit zero means off.",
    steps: [
      [null, "[2]", "The first window has no setting. Use 2."],
      [0, "[2, 0]", "The second is deliberately dark. Preserve zero."],
      [3, "[2, 0, 3]", "The third has its own brightness, 3."],
    ],
    task: "Replace each null with 2 and preserve every other brightness. Return the new list in order.",
    hint: "Use n ?? 2. Using n || 2 would turn an intentional zero into 2.",
    lesson: "operators-and-destructuring",
    starter: "  return values.map(n => n ?? ___);",
    example: "const brightness = null ?? 2; // 2\nconst dark = 0 ?? 2; // 0",
    cases: [
      [[], []],
      [[0], [0]],
      [
        [null, 0, 3],
        [2, 0, 3],
      ],
      [
        [null, null],
        [2, 2],
      ],
    ],
    patrol: ["Glass ray", "Blind lamp", "Shard gull"],
    scouts: [
      [
        "Which value means a missing setting here?",
        ["0", "null", "2"],
        1,
        "Zero explicitly switches a window off.",
      ],
      [
        "A window receives 4. What does it display?",
        ["2", "0", "4"],
        2,
        "Use the supplied value when present.",
      ],
      [
        "Which fallback keeps zero?",
        ["??", "||"],
        0,
        "The first only replaces missing values. The second replaces zero too.",
      ],
    ],
    finale: [
      "The backup changes to 5. Three windows receive [0, null, 2]. What total brightness reaches the harbor?",
      ["12", "7", "2"],
      1,
      "Keep 0, supply 5, and keep 2. The three windows sum to 7.",
    ],
    ending:
      "One window stays dark. Through it Rook spots a boat sailing without lights.",
  },
];
