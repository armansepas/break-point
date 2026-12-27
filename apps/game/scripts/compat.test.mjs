import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const file = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
test("classic campaigns still require the original 60 answers", () => {
  const trials = JSON.parse(file("../src/lib/published-trials.json"));
  const manifest = JSON.parse(
    file("../../../packages/content-sdk/generated/manifest.json"),
  );
  const ids = Object.values(trials).flat();
  assert.equal(new Set(ids).size, 60);
  assert.equal(
    createHash("sha256").update(JSON.stringify(trials)).digest("hex"),
    "ff4f1223c0c204f61bf614ea7c4807ced748e531940c0daf3cb39960c6ff6164",
  );
  for (const [topic, keys] of Object.entries(trials))
    for (const key of keys)
      assert.ok(
        manifest.challenges.some((c) => c.id === key && c.topicId === topic),
        key,
      );
});
test("upgrading twice preserves existing players and deduplicates adventure marks", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(file("../../../packages/db/drizzle/0000_icy_ego.sql"));
  db.exec(
    "INSERT INTO user(id,name,email,created_at,updated_at) VALUES ('p','P','p@test.invalid',1,1); INSERT INTO user_profiles(user_id,display_name,xp_total,current_streak,updated_at) VALUES ('p','P',321,9,1); INSERT INTO user_achievements(user_id,achievement_id,unlocked_at) VALUES ('p','first',1)",
  );
  const before = () =>
    db
      .prepare(
        "select * from user_profiles join user_achievements using(user_id)",
      )
      .all();
  const snapshot = before();
  for (let i = 0; i < 2; i++) {
    db.exec(file("../../../packages/db/drizzle/0001_special_red_skull.sql"));
    db.exec("INSERT OR IGNORE INTO adventure_marks VALUES ('p','js-first',1)");
  }
  assert.deepEqual(before(), snapshot);
  assert.equal(db.prepare("select count(*) n from adventure_marks").get().n, 1);
  db.close();
});
import { merge, keyOf } from "../src/wild/checkpoints.ts";
import { marks } from "../src/wild/campaigns.ts";
test("guest and account saves are separate and earned marks survive reloads", () => {
  assert.notEqual(keyOf(null), keyOf("guest"));
  assert.notEqual(keyOf("a"), keyOf("b"));
  const initial = { owner: null, marks: [marks[0]] };
  const later = merge(initial, [marks[1], marks[0]]);
  assert.deepEqual(
    merge(initial, JSON.parse(JSON.stringify(later.marks))),
    later,
  );
  assert.deepEqual(later.marks, marks.slice(0, 2));
});

import { extra, quests } from "../src/wild/campaigns.ts";
test("the second patrol adds three independent seals to every stage", () => {
  for (const q of quests)
    for (const [i, s] of q.chapters.entries()) {
      const patrol = extra(q, i);
      assert.equal(patrol.length, 3);
      const original = s.tasks.map((t) => q.language + "/" + t.id);
      const bonus = patrol.map((t) => q.language + "/" + t.id);
      const before = { owner: null, marks: original };
      assert.deepEqual(merge(before, []), before);
      assert.deepEqual(merge(before, bonus).marks, [...original, ...bonus]);
    }
});

test("frontier trials are disjoint, stable and teachable",()=>{
 const old=Object.values(JSON.parse(file("../src/lib/published-trials.json"))).flat();
 const ids=Object.values(JSON.parse(file("../src/lib/frontier-trials.json"))).flat();
 const catalog=JSON.parse(file("../../../packages/content-sdk/generated/manifest.json")).challenges;
 assert.equal(ids.length,108);
 assert.equal(new Set([...old,...ids]).size,168);
 const prompts=new Set(old.map(id=>catalog.find(c=>c.id===id).prompt));
 for(const id of ids){
  const c=catalog.find(c=>c.id===id);
  assert.ok(c.hint&&c.lessonId&&c.answerMarkdown,id);
  assert.ok(!prompts.has(c.prompt),id);
  prompts.add(c.prompt);
 }
});
