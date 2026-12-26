"use client";
import CodeMirror from "@uiw/react-codemirror";
import { oneDark } from "@codemirror/theme-one-dark";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql, SQLite } from "@codemirror/lang-sql";
import type { Language } from "./campaigns";
const modes = {
  javascript: javascript(),
  python: python(),
  sql: sql({ dialect: SQLite }),
};
export default function Editor({
  language,
  value,
  change,
}: {
  language: Language;
  value: string;
  change: (v: string) => void;
}) {
  return (
    <CodeMirror
      value={value}
      onChange={change}
      theme={oneDark}
      extensions={[modes[language]]}
      minHeight="168px"
      maxHeight="310px"
      aria-label="Solution"
      basicSetup={{ foldGutter: false, autocompletion: false }}
    />
  );
}
