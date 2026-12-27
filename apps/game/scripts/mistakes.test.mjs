import test from "node:test";
import assert from "node:assert/strict";
import { readGuest, recordGuest, recovered, updateHistory } from "../src/lib/mistakes.ts";

test("only missed questions enter the book and another miss reopens a retry", () => {
  assert.equal(updateHistory(undefined, true, 1), undefined);
  const missed = updateHistory(undefined, false, 2);
  const passed = updateHistory(missed, true, 3);
  assert.equal(recovered(passed), true);
  const reopened = updateHistory(passed, false, 4);
  assert.equal(recovered(reopened), false);
  assert.equal(reopened.misses, 2);
});

test("guest history survives reload and damaged data is never overwritten", () => {
  const data = new Map();
  const store = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  recordGuest("a", false, store);
  recordGuest("b", true, store);
  recordGuest("a", false, store);
  assert.deepEqual(readGuest(store).map(e => [e.id, e.misses]), [["a", 2]]);
  const [key] = data.keys();
  data.set(key, "damaged");
  assert.throws(() => recordGuest("b", false, store));
  assert.equal(data.get(key), "damaged");
});
