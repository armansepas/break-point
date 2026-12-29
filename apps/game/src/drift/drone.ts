export type Core = {
  stance: (
    kind: number,
    turn: number,
    last: number,
    before: number,
    life: number,
    player: number,
  ) => number;
  step: (op: number, a: number, b: number) => number;
  pressure: (
    time: number,
    misses: number,
    crew: number,
    caches: number,
  ) => number;
};
export async function loadCore(bytes: ArrayBuffer) {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const api = instance.exports;
  if (typeof api.__wasm_call_ctors === "function") api.__wasm_call_ctors();
  return api as unknown as Core;
}
export const commands = [
  "add",
  "sub",
  "mul",
  "div",
  "mod",
  "min",
  "max",
  "ge",
  "eq",
];
export function compile(source: string) {
  const lines = source.trim().toLowerCase().split("\n");
  if (lines.length > 12 || source.length > 256)
    throw Error("Moth has space for 12 lines and 256 characters.");
  return lines.map((line, i) => {
    const parts = line.trim().split(/\s+/);
    const [name, arg] = parts;
    const op = commands.indexOf(name);
    if (op < 0 || parts.length !== 2 || !/^([xy]|-?\d{1,2})$/.test(arg))
      throw Error(
        "Line " +
          (i + 1) +
          " needs a command and X, Y or a number from −99 to 99. Try add 1.",
      );
    return { op, arg };
  });
}
export function fly(
  core: Core,
  code: ReturnType<typeof compile>,
  x: number,
  y: number,
) {
  let value = x;
  for (const { op, arg } of code) {
    const b = arg === "x" ? x : arg === "y" ? y : Number(arg);
    if ((op === 3 || op === 4) && !b)
      throw Error("Cannot divide by zero. Check the divisor when X or Y is 0.");
    value = core.step(op, value, b);
    if (Math.abs(value) > 30000)
      throw Error(
        "Moth overloaded. Keep intermediate results between −30000 and 30000.",
      );
  }
  return value;
}
export const samples = [
  [5, 4],
  [0, 2],
  [13, 7],
  [2, 2],
];
export function check(core: Core, source: string, reference: string) {
  const code = compile(source),
    expected = compile(reference);
  for (let x = 0; x <= 20; x++)
    for (let y = 0; y <= 20; y++) {
      const target = fly(core, expected, x, y),
        actual = fly(core, code, x, y);
      if (actual !== target)
        throw Error(
          "X = " +
            x +
            ", Y = " +
            y +
            " → Moth sent " +
            actual +
            ". Needed " +
            target +
            ".",
        );
    }
}
