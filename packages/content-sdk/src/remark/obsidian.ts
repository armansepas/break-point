import { visit } from "unist-util-visit";

export type WikilinkResolver = (target: string) => { url: string | null; title?: string | null };

interface MdastNode {
  type: string;
  value?: string;
  url?: string;
  children?: MdastNode[];
  data?: Record<string, unknown>;
}

/**
 * Transforms Obsidian [[Target#Heading|Label]] wikilinks in text nodes into standard Markdown links
 * so Fumadocs MDX renders navigable links while keeping Obsidian authoring native.
 */
export function remarkObsidianWikilinks(resolver?: WikilinkResolver) {
  return () => (tree: MdastNode) => {
    visit(tree, "text", (node: MdastNode, index?: number, parent?: MdastNode) => {
      if (!parent || typeof index !== "number" || typeof node.value !== "string") return;
      if (!node.value.includes("[[")) return;

      const re = /\[\[([^\]]+)\]\]/g;
      const newNodes: MdastNode[] = [];
      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = re.exec(node.value)) !== null) {
        if (match.index > lastIndex) {
          newNodes.push({ type: "text", value: node.value.slice(lastIndex, match.index) });
        }

        const raw = match[1].replace(/\\\|/g, "|");
        const [targetPart, aliasPart] = raw.split("|");
        const target = targetPart.trim();
        const label = (aliasPart ?? targetPart.split("#")[0].replace(/^_/, "")).trim();
        const resolved = resolver?.(target);

        if (resolved?.url) {
          newNodes.push({
            type: "link",
            url: resolved.url,
            children: [{ type: "text", value: label }],
          });
        } else {
          newNodes.push({ type: "emphasis", children: [{ type: "text", value: label }] });
        }

        lastIndex = match.index + match[0].length;
      }

      if (lastIndex < node.value.length) {
        newNodes.push({ type: "text", value: node.value.slice(lastIndex) });
      }

      if (newNodes.length > 0 && parent.children) {
        parent.children.splice(index, 1, ...newNodes);
      }
    });
  };
}

/**
 * Strips inline `#level/mid` and `#level/senior` tags into clean emphasis badges in Markdown/MDX
 * (apps/docs can style or enhance via MDX components).
 */
export function remarkLevelTags() {
  return (tree: MdastNode) => {
    visit(tree, "text", (node: MdastNode, index?: number, parent?: MdastNode) => {
      if (!parent || typeof index !== "number" || typeof node.value !== "string") return;
      if (!node.value.includes("#level/")) return;

      const re = /#level\/(junior|mid|senior|nerd)\b/g;
      const newNodes: MdastNode[] = [];
      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = re.exec(node.value)) !== null) {
        if (match.index > lastIndex) {
          newNodes.push({ type: "text", value: node.value.slice(lastIndex, match.index) });
        }
        newNodes.push({
          type: "inlineCode",
          value: `level:${match[1]}`,
        });
        lastIndex = match.index + match[0].length;
      }

      if (lastIndex < node.value.length) {
        newNodes.push({ type: "text", value: node.value.slice(lastIndex) });
      }

      if (newNodes.length > 0 && parent.children) {
        parent.children.splice(index, 1, ...newNodes);
      }
    });
  };
}

/**
 * Annotates Obsidian `> [!type] Title` callout blockquotes with clean `data-callout` attributes
 * and strips the `[!type]` marker so they render cleanly in Fumadocs.
 */
export function remarkObsidianCallouts() {
  return (tree: MdastNode) => {
    visit(tree, "blockquote", (node: MdastNode) => {
      const firstPara = node.children?.[0];
      if (!firstPara || firstPara.type !== "paragraph") return;
      const firstChild = firstPara.children?.[0];
      if (!firstChild || firstChild.type !== "text" || typeof firstChild.value !== "string") return;

      const m = /^\[!([a-zA-Z0-9_-]+)\]([+-])?(?:[ \t]+([^\n]*))?(?:\n([\s\S]*))?$/.exec(firstChild.value);
      if (!m) return;

      const calloutType = m[1].toLowerCase();
      const title = (m[3] || calloutType).trim();
      const rest = m[4] ?? "";

      node.data = {
        ...node.data,
        hProperties: {
          "data-callout": calloutType,
          "data-callout-title": title,
        },
      };

      const titleNode: MdastNode = {
        type: "strong",
        children: [{ type: "text", value: title }],
      };

      if (rest) {
        firstPara.children?.splice(0, 1, titleNode, { type: "break" }, { type: "text", value: rest });
      } else {
        firstPara.children?.splice(0, 1, titleNode);
      }
    });
  };
}
