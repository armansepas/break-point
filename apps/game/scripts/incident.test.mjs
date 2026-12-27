import test from "node:test";
import assert from "node:assert/strict";
import { replay } from "../src/app/incidents/replay.ts";

test("a retry reuses its receipt while a second purchase charges separately", () => {
  for (const [policy, receipts] of Object.entries({
    request: ["C1", "C2", "C3"],
    customer: ["C1", "C1", "C1"],
    operation: ["C1", "C1", "C2"],
  })) {
    const rows = replay(policy);
    assert.deepEqual(rows.map(row => row.receipt), receipts);
    assert.equal(rows.every(row => row.pass), policy === "operation");
  }
});
