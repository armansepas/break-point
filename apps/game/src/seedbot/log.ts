import type { Language, Result } from "./campaign";

// Inject only inside the disposable interpreter. The host receives plain JSON.
export function withLog(language: Language, source: string) {
  if (language === "sql") return source;
  if (language === "python")
    return `def solve(values):
    _lines = []
    def print(*args, sep=" ", **kwargs):
        if len(_lines) < 32:
            _lines.append(sep.join(map(str, args))[:160])
    def _program():
${source
  .split("\n")
  .map((line) => "        " + line)
  .join("\n")}
        return solve
    answer = _program()(values)
    return [answer, _lines]`;
  return `function solve(values) {
  const lines = [];
  const console = { log(...args) {
    if(lines.length < 32) lines.push(args.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ').slice(0,160));
  }};
  const program = (() => {
${source}
    return solve;
  })();
  return [program(values), lines];
}`;
}
export function unpack(row: Result) {
  if (row.error) return row;
  const pair = row.actual;
  if (!Array.isArray(pair) || !Array.isArray(pair[1]))
    return { error: "Return your answer from solve." };
  return {
    actual: pair[0],
    lines: pair[1].filter((x) => typeof x === "string").slice(0, 32),
  };
}
