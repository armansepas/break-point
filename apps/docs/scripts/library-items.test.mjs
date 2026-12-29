import test from "node:test";
import assert from "node:assert/strict";
import {
  compareLabels,
  byTitle,
  noteLabel,
  readPins,
  togglePin,
} from "../src/lib/library-items.ts";

test("sorts visible labels case-insensitively with natural numbering", () => {
  const topic = { title: "Git", docsUrl: "/git" };
  const labels = [
    topic,
    { title: "Git Lesson 10" },
    { title: "Git lesson 2" },
    { title: "A Git Guide" },
  ]
    .map((note) => noteLabel(note, topic))
    .sort(compareLabels);
  assert.deepEqual(labels, [
    "Reading order",
    "A Git Guide",
    "lesson 2",
    "Lesson 10",
  ]);
  const topics = [{ title: "React" }, { title: "pandas" }];
  assert.equal([...topics].sort(byTitle)[0].title, "pandas");
});

test("topic and interview pins persist separately and unpin independently", () => {
  const first = togglePin(readPins(null), "topic:git");
  const both = togglePin(first, "interviews:git");
  const restored = readPins(JSON.stringify([...both, ...first]));
  assert.deepEqual(restored, both);
  assert.deepEqual(togglePin(restored, "topic:git"), ["interviews:git"]);
  assert.deepEqual(first, ["topic:git"]);
});

test("rejects malformed pin storage instead of treating it as an empty list", () => {
  for (const value of ["broken", "{}", "[42]"])
    assert.throws(() => readPins(value));
});

test("80/20 always comes before numbered and alphabetic lessons", () => {
  assert.deepEqual(["Z", "3 Changes", "80/20", "A"].sort(compareLabels),
    ["80/20", "3 Changes", "A", "Z"]);
});

test("folder entry points stay above the alphabetical lessons", () => {
  const topic = { title: "SQL", docsUrl: "/sql" };
  const notes = ["Aggregates", "80/20", "Start Here", "Overview"].map((label) => ({
    title: "SQL " + label,
    docsUrl: "/sql/" + label,
  }));
  const labels = [...notes, topic].map((note) => noteLabel(note, topic));
  assert.deepEqual(labels.sort(compareLabels), [
    "Overview", "Start Here", "Reading order", "80/20", "Aggregates",
  ]);
});
