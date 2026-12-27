import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeProgress } from "../src/lib/player-progress.ts";
const catalog = {
  lessons: [{ ids: ["a", "b"] }],
  regions: [[["x", "y"], ["z"]]],
  arenas: [{ ids: ["one", "two", "three"], patrol: ["extra"] }],
  receipt: ["basket"],
  workshops: ["basket", "gate"],
  roads: ["road"],
  city: ["guard"],
  beacons: ["dusk"],
  deliveries: ["dock"],
};
const guest = { mode: "guest", user: null };
const user = {
  mode: "authenticated",
  user: { id: "a" },
  completedLessonIds: ["b"],
  solvedChallengeIds: ["x"],
};
const storage = {
  getItem: (key) =>
    ({
      "bp:read": '["a","a","b"]',
      "bp:solved": '["x","y","z"]',
      "bp:adventure:v1:guest": '["road","extra","basket","dusk"]',
      "bp:adventure:v1:account:a": '["one","two"]',
    })[key] ?? null,
};
test("dashboard merges the owner's marks, separates optional goals and never counts duplicates", () => {
  const a = summarizeProgress(
    catalog,
    user,
    { owner: "a", marks: ["two", "three"] },
    storage,
  );
  assert.equal(a.reading.count, 1);
  assert.equal(a.arenas[0].count, 3);
  assert.equal(a.arenas[0].bonus.count, 0);
  assert.equal(a.relics, 0);
  const g = summarizeProgress(
    catalog,
    guest,
    { owner: null, marks: [] },
    storage,
  );
  assert.equal(g.reading.count, 2);
  assert.equal(g.arenas[0].count, 0);
  assert.equal(g.arenas[0].bonus.count, 1);
  assert.equal(g.relics, 1);
  assert.equal(g.receipt.count, 1);
  assert.equal(g.city.count, 0);
  assert.equal(g.roads.count, 1);
  assert.equal(g.beacons.count, 1);
});
test("a changed owner or broken device save never becomes an empty dashboard", () => {
  assert.throws(() =>
    summarizeProgress(catalog, user, { owner: null, marks: [] }, storage),
  );
  assert.throws(() =>
    summarizeProgress(
      catalog,
      guest,
      { owner: null, marks: [] },
      { getItem: () => "invalid" },
    ),
  );
});
