"use client";
import { useEffect, useMemo, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { EditorView } from "@codemirror/view";
import {
  HighlightStyle,
  syntaxHighlighting,
  syntaxTree,
} from "@codemirror/language";
import { linter, type Diagnostic } from "@codemirror/lint";
import { tags as t } from "@lezer/highlight";
import {
  LSPClient,
  serverCompletion,
  serverDiagnostics,
  hoverTooltips,
} from "@codemirror/lsp-client";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql, SQLite } from "@codemirror/lang-sql";
import type { Language } from "./campaigns";

const modes = {
  javascript: javascript(),
  python: python(),
  sql: sql({
    dialect: SQLite,
    schema: {
      loot: ["id", "hero", "gold"],
      heroes: ["id"],
      chests: ["id", "hero"],
    },
  }),
};
const dusk = EditorView.theme(
  {
    "&": {
      backgroundColor: "#101928",
      color: "#deebfa",
      borderRadius: "9px",
      border: "1px solid #354861",
      overflow: "hidden",
    },
    "&.cm-focused": { outline: "2px solid #67d9c6" },
    ".cm-scroller": {
      fontFamily: "ui-monospace, monospace",
      lineHeight: "1.7",
    },
    ".cm-content": { caretColor: "#ffcf81", padding: "10px 0" },
    ".cm-gutters": {
      backgroundColor: "#0e1522",
      color: "#8194af",
      border: "none",
    },
    ".cm-activeLine,.cm-activeLineGutter": { backgroundColor: "#1e3046" },
    "&.cm-focused .cm-selectionBackground,.cm-selectionBackground": {
      backgroundColor: "#364f6c",
    },
    ".cm-tooltip,.cm-tooltip-autocomplete": {
      backgroundColor: "#172438",
      color: "#ecf6ff",
      border: "1px solid #526886",
    },
    ".cm-tooltip-autocomplete ul li[aria-selected]": {
      backgroundColor: "#295653",
      color: "#fff",
    },
  },
  { dark: true },
);
const colors = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [t.keyword, t.operator], color: "#f49ac6" },
    { tag: [t.string, t.regexp], color: "#95e6b4" },
    { tag: [t.number, t.bool, t.null], color: "#ffca80" },
    { tag: [t.propertyName, t.function(t.variableName)], color: "#7bdcf0" },
    { tag: t.comment, color: "#9eafc6", fontStyle: "italic" },
  ]),
);
const syntax = linter((view) => {
  const issues: Diagnostic[] = [];
  if (!view.state.doc.toString().includes("___"))
    syntaxTree(view.state).iterate({
      enter(node) {
        if (node.type.isError)
          issues.push({
            from: node.from,
            to: node.to,
            severity: "error",
            message: "Check the syntax here and on the preceding line.",
          });
      },
    });
  return issues;
});
const setup = {
  foldGutter: false,
  autocompletion: true,
  highlightActiveLine: true,
};
export default function Editor({
  language,
  value,
  change,
  locked = false,
}: {
  language: Language;
  value: string;
  change: (v: string) => void;
  locked?: boolean;
}) {
  const [client, setClient] = useState<LSPClient>();
  useEffect(() => {
    if (language !== "javascript") return;
    const worker = new Worker("/practice-runtime/javascript-lsp.js", {
      type: "module",
    });
    const listeners = new Set<(value: string) => void>();
    worker.onmessage = (e) => listeners.forEach((fn) => fn(e.data));
    const lsp = new LSPClient({
      extensions: [serverCompletion(), serverDiagnostics(), hoverTooltips()],
    }).connect({
      send: (message) => worker.postMessage(message),
      subscribe: (fn) => listeners.add(fn),
      unsubscribe: (fn) => listeners.delete(fn),
    });
    worker.onerror = () => setClient(undefined);
    setClient(lsp);
    return () => {
      lsp.disconnect();
      worker.terminate();
    };
  }, [language]);
  const extensions = useMemo(
    () => [
      modes[language],
      colors,
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({
        "aria-label": "Your answer",
        autocapitalize: "off",
        spellcheck: "false",
      }),
      language === "javascript" && client
        ? client.plugin("file:///answer.js", "javascript")
        : syntax,
    ],
    [language, client],
  );
  return (
    <>
      <CodeMirror
        value={value}
        onChange={change}
        theme={dusk}
        extensions={extensions}
        minHeight="110px"
        maxHeight="320px"
        readOnly={locked}
        basicSetup={setup}
      />
      <small>
        Enter adds a line · Ctrl + Space suggests code · Esc then Tab leaves the
        editor
      </small>
    </>
  );
}
