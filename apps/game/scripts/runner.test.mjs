import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import { run as js } from "./runners/javascript.mjs";
import { run as sql } from "./runners/sql.mjs";
globalThis.fetch = () =>
  new Response(
    fs.readFileSync(
      new URL("../public/practice-runtime/python.wasm", import.meta.url),
    ),
  );
const { run: py } = await import("./runners/python.mjs");
test("QuickJS executes learner functions in a new realm, catching syntax errors and loops", () => {
  assert.equal(js("function solve(a){ return a*2 }", 2), 4);
  assert.notEqual(js("function solve(a){ return a }", 2), 4);
  assert.equal(js("function solve(a){ return typeof fetch }", 2), "undefined");
  assert.throws(() => js("function solve(}", 2));
  assert.throws(() => js("function solve(){while(true){}}", 2), /interrupted/);
});
test("WASI Python returns lists and reports syntax errors", async () => {
  assert.deepEqual(await py("def solve(a): return a[::-1]", [2, 3]), [3, 2]);
  await assert.rejects(py("def solve(a) return a", 0), /SyntaxError/);
});
test("SQL runs on fresh fixtures", () => {
  const query = "SELECT * FROM loot";
  assert.deepEqual(
    sql(query, "CREATE TABLE loot(x); INSERT INTO loot VALUES(1);"),
    [[1]],
  );
  assert.throws(() => sql(query, "CREATE TABLE other(x);"), /no such table/);
});
import { quests, marks } from "../src/wild/campaigns.ts";
import { solutions } from "../src/wild/solutions.ts";
test("published adventure IDs, lesson references, unlock order and all coding examples", async () => {
  const m = JSON.parse(
    fs.readFileSync(
      new URL(
        "../../../packages/content-sdk/generated/manifest.json",
        import.meta.url,
      ),
    ),
  );
  assert.equal(new Set(marks).size, marks.length);
  for (const q of quests) {
    const first = q.chapters.findIndex((s) =>
      s.tasks.some((t) => t.kind === "code"),
    );
    assert.ok(first === 1 || first === 2);
    for (const s of q.chapters) {
      assert.equal(s.tasks.length, 3);
      for (const t of s.tasks) {
        assert.ok(
          m.lessons.some((n) => n.id === q.language + "/" + t.lesson),
          t.lesson,
        );
        if (t.kind === "choose") assert.ok(t.choices.includes(t.answer));
        if (t.kind !== "code") continue;
        for (const [input, want] of t.cases) {
          const run = { sql, python: py, javascript: js }[q.language];
          assert.deepEqual(await run(solutions[t.id], input), want, t.id);
        }
      }
    }
  }
});

test("each puzzle offers a clue and a separate worked explanation", () => {
  for (const quest of quests) {
    for (const chapter of quest.chapters) {
      for (const task of chapter.tasks) {
        assert.ok(
          task.prompt.trim() && task.hint.trim() && task.explanation.trim(),
          task.id,
        );
        assert.notEqual(task.hint, task.explanation, task.id);
        const path = `../../../apps/docs/public/content-api/${quest.language}/${task.lesson}.json`;
        const lesson = JSON.parse(
          fs.readFileSync(new URL(path, import.meta.url), "utf8"),
        );
        assert.match(lesson.markdown, /^## Adventure practice$/m, task.id);
        if (task.kind === "repair")
          assert.ok(task.snippet.includes("___"), task.id);
      }
    }
  }
});

test("the published catalog keeps hints separate from questions and grading", () => {
  const { challenges } = JSON.parse(
    fs.readFileSync(
      new URL(
        "../../../packages/content-sdk/generated/manifest.json",
        import.meta.url,
      ),
    ),
  );
  for (const card of challenges) {
    assert.ok(card.hint?.trim(), card.id);
    assert.ok(card.docsUrl, card.id);
    assert.doesNotMatch(card.prompt, /\[!tip\]- Hint/, card.id);
    assert.ok(card.answerMarkdown || card.explanation, card.id);
    assert.ok(!card.prompt.includes(card.hint), card.id);
  }
});

import { renderLesson } from "../src/lib/study.ts";
import { displayChoices } from "../src/lib/choices.ts";
test("lesson drawer links to definitions and keeps the worked answer closed", () => {
  const lesson = JSON.parse(
    fs.readFileSync(
      new URL(
        "../../../apps/docs/public/content-api/javascript/array-method-selection.json",
        import.meta.url,
      ),
    ),
  );
  const html = renderLesson(
    lesson.markdown,
    lesson.links,
    "https://example.org",
  );
  assert.match(html, /<details><summary>Walk through the answer<\/summary>/);
  assert.match(
    html,
    /href="https:\/\/example.org\/docs\/[^"]+#predicate">predicate<\/a>/,
  );
});

test("rotating classic choices preserves the submitted indices", () => {
  const options = ["first", "second", "third", "fourth"];
  const choices = displayChoices("jsf-04", options);
  assert.equal(new Set(choices.map((c) => c.index)).size, options.length);
  for (const { label, index } of choices) assert.equal(options[index], label);
});

test("standalone Drizzle questions carry the shared starting data", () => {
  const m = JSON.parse(
    fs.readFileSync(
      new URL(
        "../../../packages/content-sdk/generated/manifest.json",
        import.meta.url,
      ),
    ),
  );
  const cards = m.challenges.filter((card) => card.topicId === "drizzle-orm");
  assert.ok(cards.length);
  for (const card of cards)
    assert.match(card.setup, /Core lists three dishes/, card.id);
});

import { hunts, scan, start } from "../src/drift/hunts.ts";
import { decode, guest, template } from "../src/drift/forge.ts";
test("weapon programs run against fixtures and changing live targets in QuickJS", () => {
  for (const [slot, h] of hunts.entries()) {
    const source = guest(template(slot, true));
    for (const [input, want] of h.cases) {
      const result = decode(slot, input, js(source, input));
      assert.deepEqual(result.hits, want);
      assert.equal(result.label, h.weapon);
    }
    for (let turn = 0; turn < 4; turn++) {
      const input = scan({ ...start(h, []), turn }, slot);
      decode(slot, input, js(source, input));
    }
    assert.throws(() => js(guest("function solve("), []));
    const [nonEmpty] = h.cases.find(([, output]) => output.length > 0);
    assert.throws(() =>
      decode(
        slot,
        nonEmpty,
        js(
          guest(
            'function solve(){return []} function button(){return ["a","burst"]}',
          ),
          nonEmpty,
        ),
      ),
    );
    assert.throws(() => decode(slot, [], [[], ["bad", "admin"]]));
    assert.throws(() => js(guest(template(slot)), h.cases[2][0]));
  }
});
