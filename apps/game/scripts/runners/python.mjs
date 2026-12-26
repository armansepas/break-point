import { WASI } from "@runno/wasi";
const bytes = await (
  await fetch("/practice-runtime/python.wasm")
).arrayBuffer();
export async function run(source, input) {
  let stdout = "",
    stderr = "";
  function cap(s) {
    if (s.length > 16384) throw Error("Output limit reached.");
    return s;
  }
  const program =
    source +
    "\nimport json\nprint(json.dumps(solve(json.loads(" +
    JSON.stringify(JSON.stringify(input)) +
    "))))";
  const result = await WASI.start(
    new Response(bytes, { headers: { "Content-Type": "application/wasm" } }),
    {
      args: ["python", "-I", "-S", "-c", program],
      stdout: (t) => (stdout = cap(stdout + t)),
      stderr: (t) => (stderr = cap(stderr + t)),
    },
  );
  if (result.exitCode || stderr)
    throw Error(stderr.trim().slice(-450) || "Python stopped early.");
  return JSON.parse(stdout.trim().split("\n").at(-1));
}
