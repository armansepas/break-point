import { Marked } from "marked";

// The same reader serves local lessons and the static content-api snapshot.
export function renderLesson(markdown: string, links: Record<string, string>, docs: string) {
  const reader: Marked = new Marked({
    renderer: {
      blockquote(token) {
        const marker = /^\[![\w-]+\]([+-]?)[ \t]*([^\n]*)/.exec(token.text);
        if (!marker) return false;
        const title = reader.parseInline(marker[2], { async: false });
        const body = reader.parse(token.text.slice(marker[0].length).trim(), { async: false });
        return marker[1]
          ? `<details${marker[1] === "+" ? " open" : ""}><summary>${title}</summary>${body}</details>`
          : `<blockquote><strong>${title}</strong>${body}</blockquote>`;
      },
    },
  });
  const readable = markdown.replace(/\[\[([^\]\n]+)\]\]/g, (whole, raw: string) => {
    const [target, alias] = raw.replace(/\\\|/g, "|").split("|");
    const path = links[target];
    if (!path?.startsWith("/")) return whole;
    const label = alias || target.split("#")[0].replace(/^_/, "");
    return `[${label}](<${docs}${path}>)`;
  });
  return reader.parse(readable, { async: false });
}
