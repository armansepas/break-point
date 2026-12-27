// A single-document LSP server. Source is parsed for editing, never executed.
import ts from "typescript";
const file = "/answer.js";
const lib = "/lib.d.ts";
const types =
  STANDARD_TYPES + "\ndeclare const console: {log(...values: any[]): void};";
let source = "",
  version = 0;
const read = (name) =>
  name === file ? source : name === lib ? types : undefined;
const service = ts.createLanguageService({
  getCompilationSettings: () => ({
    allowJs: true,
    checkJs: true,
    noLib: true,
    target: ts.ScriptTarget.ESNext,
  }),
  getScriptFileNames: () => [file, lib],
  getScriptVersion: (name) => String(name === file ? version : 0),
  getScriptSnapshot(name) {
    const text = read(name);
    return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
  },
  getCurrentDirectory: () => "/",
  getDefaultLibFileName: () => lib,
  readFile: read,
  fileExists: (name) => read(name) !== undefined,
});
const send = (data) =>
  self.postMessage(JSON.stringify({ jsonrpc: "2.0", ...data }));
const pos = (offset) =>
  ts.getLineAndCharacterOfPosition(
    service.getProgram().getSourceFile(file),
    offset,
  );
const offset = (p) =>
  ts.getPositionOfLineAndCharacter(
    service.getProgram().getSourceFile(file),
    p.line,
    p.character,
  );
self.onmessage = ({ data }) => {
  const { id, method, params } = JSON.parse(data);
  const reply = (result) => send({ id, result });
  try {
    switch (method) {
      case "initialize":
        return reply({
          capabilities: {
            textDocumentSync: 1,
            hoverProvider: true,
            completionProvider: { triggerCharacters: ["."] },
          },
        });
      case "textDocument/didOpen":
      case "textDocument/didChange": {
        source = params.textDocument.text ?? params.contentChanges[0].text;
        version++;
        const diagnostics = source.includes("___")
          ? []
          : service.getSyntacticDiagnostics(file).map((d) => ({
              range: { start: pos(d.start), end: pos(d.start + d.length) },
              severity: 1,
              message: ts.flattenDiagnosticMessageText(d.messageText, "\n"),
            }));
        return send({
          method: "textDocument/publishDiagnostics",
          params: {
            uri: params.textDocument.uri,
            version: params.textDocument.version,
            diagnostics,
          },
        });
      }
      case "textDocument/completion": {
        const list = service.getCompletionsAtPosition(
          file,
          offset(params.position),
          {},
        );
        return reply(
          list?.entries.map((e) => ({ label: e.name, detail: e.kind })) ?? [],
        );
      }
      case "textDocument/hover": {
        const info = service.getQuickInfoAtPosition(
          file,
          offset(params.position),
        );
        return reply(
          info
            ? {
                contents: {
                  kind: "plaintext",
                  value:
                    ts.displayPartsToString(info.displayParts) +
                    "\n" +
                    ts.displayPartsToString(info.documentation),
                },
              }
            : null,
        );
      }
      default:
        if (id != null) reply(null);
    }
  } catch {
    if (id != null)
      send({
        id,
        error: { code: -32603, message: "Editor analysis unavailable" },
      });
  }
};
