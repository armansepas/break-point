import { huntMarks } from "../src/drift/hunts.ts";
import { driftMarks } from "../src/drift/atlas.ts";
import { arcadeMarks } from "../src/app/arcade/rules.ts";
import { workshops } from "../src/city/workshops.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  City,
  index,
  center,
  restorePoint,
  stop,
  area,
  passable,
  span,
  width,
  height,
} from "./legacy-city.ts";
import { cityMarks, districts } from "../src/city/districts.ts";
import { marks, quests, extra, roadTrials } from "../src/wild/campaigns.ts";
import { merge } from "../src/wild/checkpoints.ts";
import fs from "node:fs";
test("all city stations and their exercises have persistent marks and local guides", () => {
  assert.equal(cityMarks.length, 36);
  assert.equal(new Set(marks).size, marks.length);
  for (const [i, d] of districts.entries()) {
    const p = center(i);
    assert.equal(index(p.x, p.y), i);
    assert.ok(passable(p.x, p.y));
    for (const task of d.tasks) {
      const file = new URL(
        "../../../apps/docs/public/content-api/" + task.lesson + ".json",
        import.meta.url,
      );
      const note = JSON.parse(fs.readFileSync(file));
      assert.match(note.markdown, /^## Adventure practice$/m);
      assert.ok(task.hint && task.explanation && task.answer);
      if (task.kind === "choose") assert.ok(task.choices.includes(task.answer));
    }
  }
});
test("city boundaries, healing, deferring a puzzle, solving and restoring a save", () => {
  const f = new City([], { x: NaN, y: 3 });
  assert.deepEqual(f.hero, center(0));
  assert.ok(!passable(width, height));
  f.keys.add("KeyD");
  f.keys.add("Space");
  for (let i = 0; i < 300 && !f.fight; i++) {
    if (i === 30) f.keys.delete("KeyD");
    f.tick(0.016);
  }
  assert.equal(f.fight?.mark, cityMarks[0]);
  f.resolve(false);
  assert.equal(f.marks.size, 0);
  f.fight = f.actors[0];
  f.resolve(true);
  assert.equal(f.charge, 3);
  const save = merge({ owner: null, marks: [marks[0]] }, [
    ...f.marks,
    cityMarks[0],
  ]);
  assert.deepEqual(save.marks, [marks[0], cityMarks[0]]);
  const later = new City(save.marks);
  assert.notEqual(later.target().mark, cityMarks[0]);
  later.travel(4);
  assert.equal(later.zone, 4);
  later.hp = 1;
  later.hit = 0;
  later.hurt();
  assert.ok(later.fallen);
  later.travel(4);
  assert.equal(later.hp, later.max);
  assert.equal(later.marks.size, 1);
});
test("every district border can be walked and every monster is reachable", () => {
  const f = new City(marks);
  assert.equal(f.actors.length, 108);
  assert.equal(f.seals, 36);
  for (const a of f.actors) assert.ok(passable(a.x, a.y));
  f.keys.add("ArrowRight");
  for (let n = 0; n < 2800; n++) f.tick(0.03);
  assert.equal(f.zone, 3);
  assert.ok(f.hero.x < width && f.hero.x > 3 * span);
  f.keys.clear();
  f.stick.y = 1;
  for (let n = 0; n < 2300; n++) f.tick(0.03);
  assert.equal(f.zone, 11);
  assert.ok(f.hero.y < height);
});
test("road drills stay separate from station seals and the original six-stage save", () => {
  const f = new City([]);
  for (const m of f.actors) {
    const note = JSON.parse(
      fs.readFileSync(
        new URL(
          "../../../apps/docs/public/content-api/" + m.task.lesson + ".json",
          import.meta.url,
        ),
      ),
    );
    assert.match(note.markdown, /^## Adventure practice$/m);
    assert.ok(marks.includes(m.mark));
    if (m.road < 0) continue;
    f.fight = m;
    f.resolve(true);
  }
  assert.equal(f.seals, 0);
  assert.equal(f.marks.size, 72);
  const old = marks.filter((m) => m.startsWith("javascript/")).slice(0, 3);
  const save = merge({ owner: "returning", marks: old }, [...f.marks]);
  assert.deepEqual(save.marks.slice(0, 3), old);
  const loaded = new City(save.marks);
  assert.equal(loaded.target().mark, cityMarks[0]);
  for (const m of loaded.actors.filter((a) => a.road < 0)) {
    loaded.fight = m;
    loaded.resolve(true);
  }
  assert.equal(loaded.seals, 36);
  assert.equal(loaded.target(), undefined);
});
test("each encounter has its own exercise across stages, patrols and city roads", () => {
  const seen = new Map();
  function check(task) {
    const key = (task.snippet || task.prompt).replace(/\s+/g, "");
    assert.ok(!seen.has(key), task.id + " repeats " + seen.get(key));
    seen.set(key, task.id);
  }
  for (const q of quests)
    q.chapters.forEach((stage, i) =>
      [...stage.tasks, ...extra(q, i)].forEach(check),
    );
  for (const d of districts) {
    d.tasks.forEach(check);
    const roads = roadTrials(d.id);
    assert.equal(roads.length, 6);
    roads.forEach(({ task }) => check(task));
  }
  for (const s of workshops.flat()) {
    assert.ok(marks.includes(s.id));
    check({ id: s.id, prompt: s.question });
  }
  assert.equal(
    seen.size + arcadeMarks.length + driftMarks.length + huntMarks.length,
    marks.length,
  );
});
test("the expanded world preserves old districts and all workshop arrivals", () => {
  for (let i = 0; i < 12; i++) {
    const p = center(i);
    assert.deepEqual(restorePoint({ x: p.x / 4, y: p.y / 4 }), p);
    assert.deepEqual(restorePoint({ ...p, version: 2 }), p);
    for (let s = 0; s < 3; s++) {
      const a = stop(i, s);
      assert.equal(index(a.x, a.y), i);
      assert.equal(area(a.x, a.y), s);
      assert.ok(passable(a.x, a.y));
    }
  }
});
test("guide excerpts point to real service code and teach safe handoffs", () => {
  const expected = [
    ["quantity: +", "Idempotency-Key", "randomUUID"],
    ["Unknown route", "Expected JSON", "AbortSignal.timeout"],
    ["Field(", "subtotal", "return old"],
    ["pg_advisory_xact_lock", "stock >=", "INSERT INTO outbox"],
    ["published_at IS NULL", "ack == [None]", "reader.commit"],
    ["15 seconds", "attempts=%s", "PRIMARY KEY REFERENCES outbox"],
    ["USER 65534", "SAFFRON_PORT", "pg_isready"],
    ["pip install", "events.py consumer", "orders:/var/lib"],
    ["count(delivered_at)", "FILTER", "results.count"],
    ["slope", "model_error", "baseline_error"],
    ["return row", "LEFT JOIN jobs", "pool.map"],
    ["change.expected", "await track", "in_transit"],
  ];
  assert.equal(workshops.length, districts.length);
  for (const [i, row] of workshops.entries()) {
    assert.equal(row.length, 3);
    for (const [k, s] of row.entries()) {
      const lines = fs
        .readFileSync(
          new URL("../../../labs/saffron/" + s.file, import.meta.url),
          "utf8",
        )
        .split("\n");
      assert.ok(
        lines
          .slice(s.start - 1, s.end)
          .join("\n")
          .includes(expected[i][k]),
        s.title,
      );
      assert.ok(s.choices[s.right]);
    }
  }
  const lock = workshops[3][0],
    relay = workshops[4][1];
  assert.equal(lock.choices[lock.right], "Take the key lock");
  assert.equal(relay.choices[relay.right], "The message can appear again");
});

import { stops, records, orderProgress } from "../src/city/order.ts";
test("receipt resumes the next missing workshop even after detours and reload", () => {
  assert.equal(stops.length, 20);
  assert.equal(records.length, stops.length);
  const ids = stops.map(([z, k]) => workshops[z][k].id);
  assert.equal(new Set(ids).size, 20);
  let save = { owner: null, marks: [ids[10], cityMarks[0]] };
  for (let i = 0; i < ids.length; i++) {
    if (i === 10) continue;
    assert.deepEqual(orderProgress(save.marks).next, stops[i]);
    save = merge(JSON.parse(JSON.stringify(save)), [ids[i], ids[i]]);
  }
  assert.deepEqual(orderProgress(save.marks), { count: 20, next: undefined });
});
