import { expected, hunts, type Style } from "./hunts.ts";
import { weaponSolutions } from "../wild/solutions.ts";
type Reading = (number | null)[];
export function template(slot: number, worked = false) {
  const h = hunts[slot];
  const body = worked
    ? weaponSolutions[h.id]
    : "function solve(values) {\n" + h.starter + "\n}";
  return (
    body +
    '\n\nfunction button(values) {\n  return ["' +
    h.weapon +
    '", "burst"];\n}'
  );
}
// The wrapper is guest code too. No player text is evaluated in the page.
export function cartridge(source: string) {
  if (source.length > 5000)
    throw Error("Keep your design under 5,000 characters.");
  return "(function(){\n" + source + "\nreturn [solve, button];\n})()";
}
export function guest(source: string) {
  return (
    "const [shoot, bind] = " +
    cartridge(source) +
    ";\nfunction solve(values){return [shoot(values.slice()), bind(values.slice())]}"
  );
}
export function decode(slot: number, values: Reading, actual: unknown) {
  const target = expected(slot, values);
  if (
    !Array.isArray(actual) ||
    JSON.stringify(actual[0]) !== JSON.stringify(target)
  ) {
    const got = Array.isArray(actual) ? actual[0] : actual;
    throw Error(
      "For " +
        JSON.stringify(values) +
        " your shots were " +
        String(JSON.stringify(got)).slice(0, 90) +
        ". Expected " +
        JSON.stringify(target) +
        ".",
    );
  }
  const binding = actual[1];
  if (
    !Array.isArray(binding) ||
    typeof binding[0] !== "string" ||
    !binding[0].trim() ||
    binding[0].length > 18 ||
    !["ward", "burst", "drain"].includes(binding[1])
  )
    throw Error(
      "Return [name, mode] from button. Use 1–18 characters and burst, ward or drain.",
    );
  return {
    slot,
    hits: actual[0] as number[],
    label: binding[0].trim(),
    style: binding[1] as Style,
  };
}
export function execute(
  slot: number,
  source: string,
  inputs: Reading[],
  signal: AbortSignal,
) {
  return new Promise<ReturnType<typeof decode>[]>((resolve, reject) => {
    const script = guest(source);
    const worker = new Worker("/practice-runtime/javascript.js", {
      type: "module",
    });
    const results: ReturnType<typeof decode>[] = [];
    let timer = setTimeout(
      () => finish(Error("Runtime did not load. Retry.")),
      15000,
    );
    function abort() {
      finish(Error("Cancelled"));
    }
    function finish(error?: unknown) {
      clearTimeout(timer);
      worker.terminate();
      signal.removeEventListener("abort", abort);
      if (error) reject(error);
      else resolve(results);
    }
    if (signal.aborted) return abort();
    signal.addEventListener("abort", abort, { once: true });
    worker.onerror = () =>
      finish(Error("Could not load the local interpreter."));
    worker.onmessage = ({ data }) => {
      if (data.ready) {
        clearTimeout(timer);
        timer = setTimeout(
          () =>
            finish(Error("Time limit reached. Check that every loop ends.")),
          4000,
        );
        worker.postMessage({ source: script, inputs });
        return;
      }
      try {
        if (data.error) throw Error(data.error);
        results.push(decode(slot, inputs[results.length], data.actual));
        if (results.length === inputs.length) finish();
      } catch (e) {
        finish(e);
      }
    };
  });
}
