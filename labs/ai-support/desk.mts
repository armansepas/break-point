// Run with Node 24. All responses are fixtures, no provider credentials needed.
import assert from "node:assert/strict";
import { generateText, Output, simulateReadableStream, streamText, tool } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { z } from "zod";

const usage = {
  inputTokens: { total: 4, noCache: 4, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 2, text: 2, reasoning: undefined },
};
const finishReason = { unified: "stop", raw: undefined } as const;
function reply(text: string) {
  return new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: "text", text }], finishReason, usage, warnings: [],
    }),
  });
}

const prompt = "Where is my lunch?";
const result = await generateText({ model: reply("Which order?"), prompt });
assert.equal(result.text, "Which order?");
const ticket = z.strictObject({
  intent: z.enum(["status", "review"]),
  order: z.number().int().positive().nullable(),
});
async function classify(fixture: string) {
  const { output } = await generateText({
    model: reply(fixture), prompt, output: Output.object({ schema: ticket }),
    maxRetries: 0,
  });
  return output;
}
assert.equal((await classify('{"intent":"status","order":null}')).order, null);
await assert.rejects(classify('{"intent":"refund","order":42}'), {name: "AI_NoObjectGeneratedError"});

const receipts = new Map([["mina:42", "accepted"], ["ali:43", "delivered"]]);
const inputSchema = z.strictObject({ order: z.number().int().positive() });
function statusFor(customer: string) {
  return tool({
    description: "Read one of the signed-in customer's receipts.",
    inputSchema,
    execute: async ({ order }) => receipts.get(customer + ":" + order) ?? "unavailable",
  });
}
const read = statusFor("mina");
for (const [order, expected] of [[42,"accepted"], [43,"unavailable"], [99,"unavailable"]] as const) {
  const input = inputSchema.parse({ order });
  assert.equal(await read.execute!(input, { toolCallId: "demo", messages: [], context: {} }), expected);
}
assert.equal(inputSchema.safeParse({ order: 43, customer: "ali" }).success, false);

const model = new MockLanguageModelV4({
  doStream: async () => ({
    stream: simulateReadableStream({ chunks: [
      { type: "text-start", id: "a" },
      { type: "text-delta", id: "a", delta: "Order " },
      { type: "text-delta", id: "a", delta: "accepted" },
      { type: "text-end", id: "a" },
      { type: "finish", finishReason, usage },
    ]}),
  }),
});
let screen = "";
for await (const delta of streamText({model, prompt}).textStream) {
  screen += delta;
  console.log(screen);
}
assert.equal(screen, "Order accepted");
