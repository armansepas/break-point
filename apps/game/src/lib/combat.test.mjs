import { test } from "node:test";
import assert from "node:assert/strict";
import { beginFight, heal, strike } from "./combat.ts";
test("a miss on the last turn is not a win", () => {
  const s = strike(beginFight(1, 0), false, 0, 0);
  assert.deepEqual(s.queue, [0]);
  assert.equal(s.hp, 3);
  assert.equal(strike(s, true, 0, 5).queue.length, 0);
});
test("potions, recovery and defeat", () => {
  const miss = (s) => strike(s, false, 1, 0);
  const s = miss(beginFight(3, 1));
  assert.equal(heal(s).heals, 1);
  assert.equal(heal(s).hp, 3);
  const down = miss(miss(s));
  assert.equal(heal(down).hp, 0);
  assert.equal(strike(strike(s, true, 2, 5), true, 2, 5).hp, 3);
});
test("relic milestones add a potion, heart and single use ward", () => {
  const equipped = beginFight(3, 1, 3);
  assert.equal(equipped.heals, 3);
  assert.equal(equipped.hp, 4);
  const first = strike(equipped, false, 1, 0);
  assert.equal(first.hp, 4);
  assert.equal(first.wards, 0);
  assert.equal(strike(first, false, 1, 0).hp, 3);
});
import {damage,focusMove} from "./combat.ts";
test("focus, charged attacks and class perks never skip questions",()=>{
 const two=strike(strike(beginFight(4,0,0,true),true,0,0),true,0,0);
 assert.equal(damage(two),2);
 assert.equal(strike(two,false,0,0).hp,2);
 const shield=focusMove(two,"ward");
 assert.equal(shield.focus,0);
 const miss=strike(shield,false,0,0);
 assert.deepEqual(miss.queue,[3,2]);assert.equal(miss.hp,4);
 assert.equal(beginFight(3,3).wards,1);
 assert.equal(beginFight(3,6).focus,2);
 assert.equal(strike({...two,hp:1,revive:true},false,5,0).hp,1);
 assert.equal(strike(two,true,4,0).wards,1);
 assert.equal(focusMove({...two,hp:1},"recover").hp,3);
});
