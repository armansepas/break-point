import test from "node:test";
import assert from "node:assert/strict";
import {
  yard,
  step,
  suggest,
  routes,
  beacons,
  arcadeMarks,
} from "../src/app/arcade/rules.ts";
import { merge } from "../src/wild/checkpoints.ts";
test("every delivery can be completed with the taught operations", () => {
  for (const { target } of routes) {
    let y = yard(target);
    for (let i = 0; i < 2 * target.length && y.sent !== target; i++) {
      const move = suggest(y, target);
      assert.notEqual(move, "undo");
      y = step(y, move, target);
    }
    assert.equal(y.sent, target);
    assert.equal(y.stack + y.queue, "");
  }
  const start = yard("213");
  assert.equal(step(start, "send", "213"), start);
  assert.equal(
    suggest(step(step(start, "hold", "213"), "hold", "213"), "213"),
    "pop",
  );
});
test("signals fit and arcade marks merge without changing a prior checkpoint", () => {
  for (const b of beacons) assert.ok(b.target > 0 && b.target < 2 ** b.lights);
  const old = "workshop/build-a-basket";
  assert.deepEqual(
    merge({ owner: null, marks: [old] }, [...arcadeMarks, ...arcadeMarks])
      .marks,
    [old, ...arcadeMarks],
  );
});
