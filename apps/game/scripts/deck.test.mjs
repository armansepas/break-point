import test from "node:test";
import assert from "node:assert/strict";
import { mixedDeck } from "../src/lib/deck.ts";
test("mixed practice rotates topics and skips duplicate prompts without changing the catalog", () => {
  const cards = ["one", "two", "one", "three", "four"].map((prompt, i) => ({
    prompt,
    id: String(i),
    topicId: i < 2 ? "a" : "b",
  }));
  const original = structuredClone(cards);
  assert.deepEqual(
    mixedDeck(cards, 0, 5).map((c) => c.prompt),
    ["one", "two", "three", "four"],
  );
  assert.deepEqual(
    mixedDeck(cards, 1, 2).map((c) => c.prompt),
    ["three", "two"],
  );
  assert.deepEqual(cards, original);
});
