// Each run gets a disposable worker. Only the guest VM sees learner code.
import { run } from "runner";
self.onmessage = async ({ data: { source, inputs } }) => {
  for (const input of inputs) {
    try {
      const actual = await run(source, input);
      if (JSON.stringify(actual).length > 16384)
        throw Error("Result too large.");
      self.postMessage({ actual });
    } catch (e) {
      self.postMessage({ error: String(e.message || e).slice(-450) });
    }
  }
};
self.postMessage({ ready: true });
