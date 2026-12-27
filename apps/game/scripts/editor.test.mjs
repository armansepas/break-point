import test from "node:test";
import assert from "node:assert/strict";
import { quests } from "../src/wild/campaigns.ts";
import { repairFeedback } from "../src/wild/repair.ts";

test("repairs accept a token or edited starter and explain a mixed lantern answer", () => {
  for (const q of quests)
    for (const t of q.chapters.flatMap((s) => s.tasks)) {
      if (t.kind !== "repair") continue;
      assert.ok(repairFeedback(t, q.language, t.snippet));
      assert.equal(repairFeedback(t, q.language, t.answer), "");
      assert.equal(
        repairFeedback(t, q.language, t.snippet.replaceAll("___", t.answer)),
        "",
      );
      if (t.id === "zero") {
        const mixed =
          "const charges = 0; console.log(charges || 5) ; console.log(null ?? 5);";
        assert.match(
          repairFeedback(t, q.language, mixed),
          /first log prints 5/,
        );
        assert.equal(
          repairFeedback(t, q.language, mixed.replace("||", "??")),
          "",
        );
      }
    }
});
test("browser language worker offers array methods, hover and syntax diagnostics", async () => {
  const received = [];
  globalThis.self = { postMessage: (data) => received.push(JSON.parse(data)) };
  try {
    await import("../public/practice-runtime/javascript-lsp.js");
    function ask(method, params) {
      self.onmessage({ data: JSON.stringify({ id: 1, method, params }) });
      return received.pop();
    }
    assert.equal(ask("initialize", {}).result.capabilities.textDocumentSync, 1);
    const textDocument = {
      uri: "file:///answer.js",
      version: 1,
      text: "const a = [1];\na.",
    };
    ask("textDocument/didOpen", { textDocument });
    assert.ok(
      ask("textDocument/completion", {
        textDocument,
        position: { line: 1, character: 2 },
      }).result.some((c) => c.label === "map"),
    );
    assert.match(
      ask("textDocument/hover", {
        textDocument,
        position: { line: 0, character: 6 },
      }).result.contents.value,
      /number/,
    );
    assert.ok(
      ask("textDocument/didChange", {
        textDocument: { uri: textDocument.uri, version: 2 },
        contentChanges: [{ text: "const x = ;" }],
      }).params.diagnostics.length,
    );
  } finally {
    delete globalThis.self;
  }
});
