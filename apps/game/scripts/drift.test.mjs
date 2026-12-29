import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { atlas, crew, driftMarks } from "../src/drift/atlas.ts";
import { check, compile, fly, loadCore } from "../src/drift/drone.ts";
import { merge } from "../src/wild/checkpoints.ts";
const load = (path) => readFileSync(new URL("../" + path, import.meta.url));
const core = await loadCore(load("public/drift/moth.wasm"));
test("all stations have files, meshes, distinct marks and executable programs", () => {
  const chart = JSON.parse(load("src/drift/chart.json"));
  const assets = JSON.parse(load("public/drift/foundry.json"));
  for (const key of ["courier", "engine", "moth", "skiff", "mill", "beacon"])
    assert.ok(assets[key].faces.length > 20);
  assert.equal(new Set(driftMarks).size, 64);
  for (const a of atlas) {
    assert.ok(chart.some((f) => f.region === a.id));
    for (const job of a.jobs) {
      check(core, job.program, job.program);
      assert.throws(() => check(core, "add 99", job.program));
    }
  }
  const save = { owner: "old", marks: ["workshop/build-a-basket"] };
  const later = merge(save, driftMarks);
  assert.deepEqual(merge(later, driftMarks).marks, [
    ...save.marks,
    ...driftMarks,
  ]);
});
test("controller bounds, alternative solutions and siege", () => {
  check(core, "max 2\nsub 2", "sub 2\nmax 0");
  for (const bad of [
    "",
    "alert(1)",
    "div 0",
    "mul 99\nmul 99\nmul 99",
    "add 1\n".repeat(13),
  ])
    assert.throws(() => fly(core, compile(bad), 10, 1));
  assert.equal(core.pressure(90, 1, 2, 0), 0);
  assert.equal(core.pressure(90, 1, 2, 1), 2);
  assert.deepEqual(
    crew(Object.fromEntries(atlas.slice(0, 9).map((a) => [a.id, "rook"]))),
    { iona: false, rook: true },
  );
});
import {
  cache,
  files,
  height,
  rails,
  destination,
  track,
  speed,
} from "../src/drift/navigation.ts";
import { readProfile, profileKey } from "../src/drift/profile.ts";
test("every import has a navigable destination and every cache is on land", () => {
  for (const f of files)
    for (const to of f.imports)
      assert.equal(destination({ from: f.file, to }).file, to);
  for (const a of atlas) {
    assert.ok(rails.some((r) => r.a === a || r.b === a));
    const c = cache(a);
    assert.ok(height(a, c.x, c.z) > 0);
  }
  for (const { a, b } of rails) {
    assert.equal(track(a, b, 0).x, a.x);
    assert.equal(track(a, b, 1).z, b.z);
  }
  assert.equal(speed(true, false, 20), 43.5);
});
test("guest reloads, account separation and unreadable saves", () => {
  const p = readProfile(null);
  p.votes.port = "rook";
  p.delivered.push("route");
  assert.deepEqual(readProfile(JSON.stringify(p)), p);
  assert.notEqual(profileKey(null), profileKey("guest"));
  assert.notEqual(profileKey("1"), profileKey("2"));
  for (const raw of ["{}", "null", "[", '{"x":1}'])
    assert.throws(() => readProfile(raw));
});

import {
  hunts,
  huntMarks,
  locks,
  parts,
  seal,
  start,
  strike,
  defense,
} from "../src/drift/hunts.ts";
test("new hunt seals survive retries without changing the old journal", () => {
  const old = { owner: null, marks: driftMarks };
  const saved = merge(merge(old, huntMarks), huntMarks);
  assert.deepEqual(saved.marks, [...driftMarks, ...huntMarks]);
  const known = hunts.map((h) => seal(h, "scroll"));
  for (const h of hunts) {
    assert.ok(locks(h, known).length);
    assert.deepEqual(locks(h, saved.marks), []);
    assert.ok(
      JSON.parse(load("public/drift/foundry.json"))[h.id].faces.length > 100,
    );
  }
  assert.ok(
    locks(
      hunts[3],
      huntMarks.filter((m) => !m.endsWith("relic")),
    ).length,
  );
  assert.ok(locks(hunts[2], huntMarks).length);
  assert.deepEqual(locks(hunts[0], [known[0], seal(hunts[0], parts[0])]), []);
});
test("Blood recognizes repeats, feints, armor, dodging, siphons, and guarded blows", () => {
  const h = hunts[0],
    b = start(h, []);
  assert.equal(defense(core, h, b), 2);
  const first = strike(core, h, b, "bolt");
  assert.equal(first.life, b.life - 2);
  assert.equal(defense(core, h, { ...first, before: 2 }), 1);
  assert.equal(
    strike(core, h, { ...first, before: 2 }, "bolt").life,
    first.life,
  );
  const exposed = strike(core, h, b, "feint");
  assert.equal(strike(core, h, exposed, "bolt").life, b.life - 10);
  assert.equal(strike(core, h, { ...b, turn: 3 }, "guard").hp, b.hp);
  assert.equal(strike(core, hunts[1], b, "bolt").life, b.life);
  assert.equal(strike(core, hunts[2], { ...b, life: 19 }, "bolt").life, 23);
  assert.equal(strike(core, h, { ...b, turn: 3, hp: 5 }, "bolt").hp, 0);
  const bait = strike(core, h, exposed, "bolt");
  const counter = strike(core, h, bait, "feint");
  assert.equal(counter.hp, bait.hp - 6);
  assert.notEqual(defense(core, h, counter), 0);
  for (const boss of hunts) {
    let state = start(boss, []);
    for (let i = 0; i < 21 && state.life && state.hp; i++)
      state = strike(core, boss, state, ["feint", "bolt", "guard"][i % 3]);
    assert.equal(state.life, 0);
    assert.ok(state.hp > 0);
  }
});

test("later bosses survive a large opening shot and adapt to the weapon that stripped the shell", () => {
  const h = hunts[2];
  const exposed = strike(core, h, start(h, huntMarks), "feint");
  const volley = { slot: 0, style: "burst", hits: [4, 4, 4] };
  const second = strike(core, h, exposed, volley);
  assert.equal(second.life, 24);
  assert.equal(second.resisted, 0);
  const window = { ...second, last: 0 };
  assert.equal(strike(core, h, window, volley).life, 12);
  assert.equal(
    strike(core, h, window, { slot: 2, style: "burst", hits: [3, 1, 2] }).life,
    0,
  );
});

import { route, scrolls } from "../src/drift/guide.ts";
test("hunt guidance follows arena locks without requiring a custom weapon", () => {
  for (const [slot, h] of hunts.entries()) {
    const entry = scrolls[slot];
    assert.equal(entry.readings.length, entry.trace.length);
    assert.equal(entry.readings.length, entry.output.length);
    const marks = [];
    const next = () => route(slot, marks, true).next;
    assert.equal(next(), "scroll");
    marks.push(seal(h, "scroll"));
    if (slot === 3) {
      assert.equal(next(), "relic");
      marks.push(...hunts.slice(0, 3).map((i) => seal(i, "relic")));
    }
    assert.equal(route(slot, marks, false).next, "travel");
    assert.equal(next(), "scout");
    marks.push(seal(h, parts[0]));
    if (slot === 1) {
      assert.equal(next(), "scout");
      marks.push(seal(h, parts[1]));
    }
    if (slot === 2) {
      assert.equal(next(), "amber");
      marks.push("drift/heart/cache");
    }
    assert.deepEqual(locks(h, marks), []);
    assert.equal(next(), "battle");
    marks.push(seal(h, "relic"));
    assert.equal(next(), "won");
  }
});

import { nearest, patrolSites, shrine } from "../src/drift/navigation.ts";
import { scan, expected } from "../src/drift/hunts.ts";
test("every island has its own reachable guardian, patrol, lesson and rewards", () => {
  assert.equal(hunts.length, atlas.length);
  for (const key of ["id", "island", "weapon", "relic"])
    assert.equal(new Set(hunts.map((h) => h[key])).size, atlas.length);
  assert.equal(new Set(huntMarks).size, atlas.length * 6);
  const questions = new Set();
  for (const [slot, h] of hunts.entries()) {
    const a = atlas.find((i) => i.id === h.island);
    assert.ok(a);
    assert.equal(h.scouts.length, 3);
    for (const [prompt, choices, answer, why] of [...h.scouts, h.finale]) {
      assert.ok(choices[answer] && why);
      assert.equal(new Set(choices).size, choices.length);
      questions.add(prompt);
    }
    const sites = patrolSites(a);
    assert.equal(sites.length, h.scouts.length);
    for (const pt of [shrine(a), ...sites]) {
      assert.equal(nearest(pt), a);
      assert.ok(height(a, pt.x, pt.z) > 0);
    }
    if (!h.region) continue;
    assert.equal(h.region.patrol.length, 3);
    assert.ok(h.region.reading.includes("#"));
    const b = start(h, []);
    assert.equal(defense(core, h, b), h.region.counter + 2);
    const hits = expected(slot, scan(b, slot));
    const first = strike(core, h, b, { slot, hits, style: "burst" });
    assert.ok(first.life < b.life, h.id);
    if (h.region.counter === 3) assert.equal(first.hp, b.hp);
  }
  assert.equal(questions.size, 64);
});
test("an original completed journal still opens Meridian without island relics", () => {
  const old = huntMarks.filter((m) =>
    /^hunt\/(nautilus|briar|vesper|meridian)\//.test(m),
  );
  assert.equal(old.length, 24);
  const loaded = merge({ owner: "traveler", marks: old }, [
    seal(hunts[4], "scroll"),
  ]);
  assert.deepEqual(locks(hunts[3], loaded.marks), []);
  assert.equal(route(3, loaded.marks, true).next, "won");
  assert.equal(route(4, loaded.marks, true).next, "scout");
  assert.equal(route(5, loaded.marks, true).next, "scroll");
});
