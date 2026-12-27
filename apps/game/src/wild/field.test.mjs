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
test("all 72 formations retain three seals, dismiss the matching group and resume correctly", () => {
  for (const region of ["forge", "temple", "forest"])
    for (let stage = 0; stage < 12; stage++)
      for (const second of [false, true]) {
        const field = new Field(
          stage,
          [false, false, false],
          0,
          0,
          region,
          second,
        );
        assert.equal(field.actors.filter((a) => a.captain < 0).length, 3);
        assert.equal(
          field.actors.length,
          5 + Math.floor((stage + 1) / 2) + Number(second),
        );
        for (const m of field.actors.slice(3)) {
          assert.ok(m.captain >= 0 && m.captain < 3);
          assert.ok(m.frame >= 0 && m.frame < 12);
        }
        for (const i of [1, 0, 2]) {
          field.mode = "puzzle";
          field.current = i;
          field.resolve(true);
          assert.ok(
            field.actors.filter((m) => m.captain === i).every((m) => m.dead),
          );
          const resume = new Field(
            stage,
            field.actors.slice(0, 3).map((m) => m.dead),
            0,
            0,
            region,
            second,
          );
          assert.deepEqual(
            resume.actors.map((m) => m.dead),
            field.actors.map((m) => m.dead),
          );
        }
        assert.equal(field.mode, "clear");
      }
});
test("defeating an escort restores ability time without answering a seal", () => {
  const f = new Field(0, [false, false, false], 0);
  const enemy = f.actors[3];
  f.hero = { ...enemy.base };
  f.skillWait = 4;
  f.queued.add("Space");
  f.tick(0.02);
  assert.ok(enemy.dead);
  assert.equal(f.mode, "roam");
  assert.equal(f.current, -1);
  assert.ok(f.skillWait < 2.51);
  assert.ok(!f.actors[enemy.captain].dead);
});
test("pounces lock their landing point and can be dodged", () => {
  const f = new Field(0, [true, false, true], 0);
  const m = f.actors[3];
  m.cool = 0;
  f.started = true;
  f.hero = { x: m.x - 65, y: m.y };
  f.tick(0.02);
  const point = { ...m.aim };
  f.hero.y += 125;
  for (let n = 0; n < 33; n++) f.tick(0.02);
  assert.ok(Math.abs(m.y - point.y) < 5);
  assert.equal(f.hp, f.max);
});
test("a spring is single use and a vent warns before it hits", () => {
  const f = new Field(0, [false, false, false], 1);
  f.started = true;
  f.hp = 1;
  f.hero = { ...f.terrain[0] };
  f.tick(0.01);
  f.tick(0.01);
  assert.equal(f.hp, 3);
  const g = new Field(2, [false, false, false], 0);
  g.started = true;
  g.hero = { ...g.terrain[0] };
  g.terrain[0].time = 0.04;
  g.tick(0.02);
  assert.equal(g.hp, g.max);
  g.tick(0.03);
  assert.equal(g.hp, g.max - 1);
});
test("all twelve bosses mark distinct attacks before firing a low-health fan", () => {
  const patterns = new Set();
  for (const biome of ["forest", "temple", "forge"])
    for (const stage of [2, 5, 8, 11]) {
      const f = new Field(stage, [true, true, false], 0, 0, biome);
      const boss = f.actors[2];
      f.started = true;
      boss.aim = { ...f.hero };
      boss.wind = 0.01;
      boss.hp = 1;
      f.tick(0.02);
      const pattern = f.hazards.map((p) => [Math.round(p.x), Math.round(p.y)]);
      assert.ok(pattern.length >= 2);
      patterns.add(JSON.stringify(pattern));
      assert.equal(f.hp, f.max);
      boss.wind = 0.01;
      f.tick(0.02);
      assert.equal(f.orbs.length, stage === 11 ? 7 : 5);
    }
  assert.equal(patterns.size, 12);
});
test("heroic pressure is optional and never changes the guard contract", () => {
  const standard = new Field(11, [false, true, false], 1, 36, "forge", true);
  const heroic = new Field(
    11,
    [false, true, false],
    1,
    36,
    "forge",
    true,
    true,
  );
  assert.equal(heroic.max, standard.max - 2);
  assert.equal(heroic.actors.length, 14);
  assert.ok(
    heroic.actors
      .filter((a) => a.captain === 1 || a.index === 1)
      .every((a) => a.dead),
  );
  heroic.hp = 1;
  heroic.mode = "puzzle";
  heroic.current = 0;
  heroic.resolve(true);
  assert.equal(heroic.hp, 1);
  assert.equal(heroic.mode, "roam");
});
test("run records count damage through healing but ignore blocks and invulnerability",()=>{
  const f=new Field(0,[false,false,false],0);
  f.ward=1;
  f.hurt();
  assert.equal(f.hitsTaken,0);
  f.ward=0;
  f.shield=0;
  f.hurt();
  f.hurt();
  f.hp=f.max;
  assert.equal(f.hitsTaken,1);
});
