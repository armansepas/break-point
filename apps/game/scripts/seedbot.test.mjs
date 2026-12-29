import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  missions,
  available,
  guide,
  assess,
  starter,
  trace,
  zones,
} from "../src/seedbot/campaign.ts";
import { run as javascript } from "./runners/javascript.mjs";
import { run as sql } from "./runners/sql.mjs";
const read = (p) => fs.readFileSync(new URL(p, import.meta.url));
globalThis.fetch = () =>
  new Response(read("../public/practice-runtime/python.wasm"));
const { run: python } = await import("./runners/python.mjs");
const {
  instance: { exports: core },
} = await WebAssembly.instantiate(read("../public/seedbot/core.wasm"));
test("Seedbot routes, milestones, lessons, movement and isolated programs", async () => {
  assert.equal(new Set(missions.map((m) => m.id)).size, 48);
  for (const zone in zones) {
    const done = [];
    for (const m of missions.filter((m) => m.zone === zone)) {
      assert.equal(m.prerequisite, done.at(-1));
      assert(available(m, done));
      assert.equal(available(m, []), !done.length);
      for (const [lang, code] of Object.entries(m.answer)) {
        const note = JSON.parse(
          read(
            "../../../apps/docs/public/content-api/" + guide(m, lang) + ".json",
          ),
        );
        assert.match(note.markdown, /^## Adventure practice$/m);
        assert.notEqual(starter(m, lang), code);
        for (const t of m.cases) {
          const actual = await { javascript, python, sql }[lang](code, t.input);
          const result = assess(m, t, { actual });
          assert(
            result.pass,
            m.id +
              " " +
              lang +
              " " +
              JSON.stringify(actual) +
              " expected " +
              t.want,
          );
          const n = typeof t.input === "number" ? t.input : 5;
          const frames = trace(
            core,
            n,
            m.zone === "forge" ? result.path.map((_, i) => i) : result.path,
          );
          assert.equal(frames.at(-1).count, t.want.length);
          for (let i = 1; i < frames.length; i++) {
            const a = frames[i - 1].cell,
              b = frames[i].cell;
            assert(
              Math.abs((a % n) - (b % n)) +
                Math.abs(Math.floor(a / n) - Math.floor(b / n)) <=
                1,
            );
          }
        }
      }
      assert(!assess(m, m.cases[0], { actual: [] }).pass, m.id);
      assert(!assess(m, m.cases[0], { error: "Syntax error" }).pass);
      done.push(m.id);
    }
  }
});
import { withLog, unpack } from "../src/seedbot/log.ts";
test("unlocked logging stays local, bounded and separate from route data", async () => {
  for (const [lang, run, source] of [
    [
      "javascript",
      javascript,
      "const solve = values => { for(let i=0;i<80;i++) console.log(i);return values }",
    ],
    [
      "python",
      python,
      "def solve(values):\n    for i in range(80):\n        print(i)\n    return values",
    ],
  ]) {
    const { actual, lines } = unpack({
      actual: await run(withLog(lang, source), [1, 2]),
    });
    assert.deepEqual(actual, [1, 2]);
    assert.equal(lines.length, 32);
    assert.equal(lines[31], "31");
  }
});
