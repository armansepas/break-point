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
