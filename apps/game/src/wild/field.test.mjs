import { test } from "node:test";
import assert from "node:assert/strict";
import { Field } from "./field.ts";
test("movement, attack range, puzzle pause, victory and code buff", () => {
  const f = new Field(1, [true, true, false], 0);
  f.keys.add("KeyD");
  f.keys.add("Space");
  f.tick(0.03);
  assert.ok(f.hero.x > 300);
  assert.equal(f.actors[2].hp, 4);
  f.hero = { x: f.actors[2].x - 50, y: f.actors[2].y };
  f.keys.delete("KeyD");
  for (let i = 0; i < 100; i++) f.tick(0.03);
  assert.equal(f.mode, "puzzle");
  const time = f.clock;
  f.tick(1);
  assert.equal(f.clock, time);
  f.resolve(true, true);
  assert.equal(f.mode, "clear");
  assert.equal(f.power, 3);
});
test("failing and retreating cannot clear a stage", () => {
  const f = new Field(0, [false, false, false], 0);
  f.mode = "puzzle";
  f.current = 0;
  f.resolve(false);
  assert.equal(f.actors[0].dead, false);
  f.shield = 0;
  f.hp = 1;
  f.hurt();
  assert.equal(f.mode, "fallen");
});
test("analog input, braking, clamped camera target and dash immunity", () => {
  const slow = new Field(0, [], 0),
    fast = new Field(0, [], 0);
  slow.stick.x = 0.35;
  fast.keys.add("KeyD");
  for (let i = 0; i < 20; i++) {
    slow.tick(0.016);
    fast.tick(0.016);
  }
  assert.ok(slow.hero.x > 300 && slow.hero.x < fast.hero.x);
  const x = fast.hero.x;
  fast.keys.clear();
  fast.tick(0.02);
  assert.ok(fast.hero.x > x);
  fast.keys.add("ShiftLeft");
  fast.tick(0.02);
  fast.hurt();
  assert.equal(fast.hp, fast.max);
  fast.hero.x = 1433;
  fast.tick(0.02);
  assert.equal(fast.hero.x, 1434);
});
test("ward unlock, projectile parry, stun, cooldown and single revival", () => {
  const f = new Field(8, [false, false, false], 0, 2);
  f.queued.add("KeyE");
  f.tick(0.02);
  assert.ok(f.ward <= 0);
  f.seals = 24;
  f.orbs.push({ x: 100, y: 100, dx: 0, dy: 0, life: 1 });
  f.hero = { ...f.actors[0].base };
  f.queued.add("KeyE");
  f.tick(0.02);
  assert.equal(f.orbs.length, 0);
  assert.equal(f.power, 2);
  assert.equal(f.wardWait, 4);
  assert.ok(f.actors[0].stun > 0);
  f.hurt();
  assert.equal(f.hp, f.max);
  f.ward = 0;
  f.queued.add("KeyE");
  f.tick(0.02);
  assert.ok(f.ward <= 0);
  f.hp = 1;
  f.hurt();
  assert.equal(f.hp, 2);
  f.shield = 0;
  f.hp = 1;
  f.hurt();
  assert.equal(f.mode, "fallen");
});
test("late bosses warn before a ground strike and allow escape", () => {
  for (const dodge of [true, false]) {
    const f = new Field(8, [true, true, false], 0, 24);
    assert.ok(f.actors[2].boss);
    f.hazardWait = 0;
    f.started = true;
    f.tick(0.02);
    assert.equal(f.hp, f.max);
    assert.equal(f.hazards.length, 1);
    if (dodge) f.keys.add("KeyD");
    for (let i = 0; i < 55; i++) f.tick(0.02);
    assert.equal(f.hp, f.max - Number(!dodge));
  }
});
test("all heroes have a usable move, a cooldown and no free victories", () => {
  for (let role = 0; role < 7; role++) {
    const f = new Field(0, [false, false, false], role);
    f.hp = 2;
    f.actors[0].x = f.hero.x + 40;
    f.queued.add("KeyQ");
    f.tick(0.02);
    assert.ok(f.skillWait > 8 && f.mode === "roam");
    assert.ok(f.actors.every((a) => a.hp >= 1 && !a.dead));
    assert.ok(
      [
        f.shield > 2,
        f.hp === 4,
        f.reach > 300,
        f.actors[1].stun > 2,
        f.power === 4,
        f.actors[1].stun > 1,
        f.actors[0].hp === 1,
      ][role],
    );
    const before = f.skillWait;
    f.cast();
    assert.equal(f.skillWait, before);
  }
});
