import type { Language, Puzzle } from "./campaigns";

export function repairFeedback(
  task: Extract<Puzzle, { snippet: string }>,
  language: Language,
  draft: string,
) {
  const clean = (s: string) => {
    const text = s
      .replace(
        language === "javascript"
          ? /\/\/[^\n]*/g
          : language === "python"
            ? /#[^\n]*/g
            : /--[^\n]*/g,
        "",
      )
      .trim();
    if (language === "sql")
      return text.toLowerCase().replace(/\s+/g, " ").replace(/;$/, "");
    if (language === "python")
      return text
        .split("\n")
        .map((line) => line.trimEnd())
        .filter(Boolean)
        .join("\n");
    return text
      .replace(/\s*(\?\?|[(){}.,=;+<>])\s*/g, "$1")
      .replace(/\s+/g, " ")
      .replace(/;$/, "");
  };
  const input = draft.trim();
  if (
    (language === "sql"
      ? input.toLowerCase() === task.answer.toLowerCase()
      : input === task.answer) ||
    clean(input) === clean(task.snippet.replaceAll("___", task.answer))
  )
    return "";
  if (task.id === "zero" && (input === "||" || /charges\s*\|\|/.test(input)))
    return "The first log prints 5. With ||, JavaScript treats 0 as false and takes the 5 on the right. The lantern is empty, so it must stay at 0. Use the same missing-value check in both lines.";
  if (input.includes("___"))
    return "There’s still a blank. Replace every ___ in the editor.";
  return "Keep the starter code and change only the blanks, or enter the missing part by itself. Reset restores the example.";
}
