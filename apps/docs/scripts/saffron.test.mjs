import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, receipt, update } from "../src/app/saffron/order.ts";

const change = (id, by = 1) => ({ type: "change", id, by });
const advance = (from) => ({ type: "advance", from });

test("the same extra shares a line, different versions stay separate", () => {
  const two = [change(1), change(1)].reduce(update, initial);
  assert.equal(receipt(two.basket).items.length, 1);
  assert.equal(receipt(two.basket).total, 2000);
  const one = update(two, change(1, -1));
  assert.equal(receipt(one.basket).total, 1300);
  const mixed = update(one, change(0));
  assert.equal(receipt(mixed.basket).items.length, 2);
  assert.equal(receipt(mixed.basket).total, 2100);
  assert.equal(receipt(initial.basket).total, 0);
});

test("a sold-out dish blocks checkout and preserves the rest of the basket", () => {
  const blocked = [change(1), change(2), { type: "stock" }, advance(0)].reduce(update, initial);
  assert.match(blocked.error, /sold out/);
  assert.equal(blocked.stage, 0);
  const ready = update(blocked, change(1, -1));
  assert.equal(receipt(ready.basket).total, 900);
  assert.equal(update(ready, advance(0)).stage, 1);
});

test("empty, repeated and late actions cannot change a receipt or skip a stage", () => {
  assert.equal(update(initial, advance(0)), initial);
  const placed = [change(0), advance(0)].reduce(update, initial);
  assert.equal(update(placed, advance(0)), placed);
  assert.equal(update(placed, change(0)), placed);
  const done = [advance(1), advance(2), advance(3)].reduce(update, placed);
  assert.equal(done.stage, 4);
  assert.equal(update(done, advance(4)), done);
  assert.equal(update(done, { type: "reset" }), initial);
});
