import { visit } from "unist-util-visit";

export type WikilinkResolver = (target: string) => { url: string | null; title?: string | null };

interface MdastNode {
  type: string;
  lang?: string;
  value?: string;
  url?: string;
  name?: string;
  attributes?: Array<{ type: string; name: string; value: string }>;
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
 * Transforms inline `#level/mid`, `#level/senior`, `#level/nerd` tags into clean badge code spans.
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
 * Transforms Obsidian `> [!type] Title` and collapsible `> [!type]- Title` callouts.
 * Collapsible callouts (`-` suffix, such as Interview Answers & Check-Yourself questions)
 * render as native HTML `<details><summary>` elements with zero client JS!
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
      const foldMarker = m[2];
      const title = (m[3] || calloutType).trim();
      const rest = m[4] ?? "";

      if (foldMarker === "-" || foldMarker === "+") {
        // Render as native <details> with <summary> so Answers & Check-Yourself stay hidden until clicked
        const summaryNode: MdastNode = {
          type: "paragraph",
          data: {
            hName: "summary",
            hProperties: { className: "bp-callout-summary" },
          },
          children: [{ type: "text", value: title }],
        };

        const remainingFirstChildren = (firstPara.children ?? []).slice(1);
        const bodyChildren: MdastNode[] = [];
        if (rest || remainingFirstChildren.length > 0) {
          bodyChildren.push({
            type: "paragraph",
            children: [
              ...(rest ? [{ type: "text", value: rest }] : []),
              ...remainingFirstChildren,
            ],
          });
        }
        bodyChildren.push(...(node.children ?? []).slice(1));

        node.data = {
          ...node.data,
          hName: "details",
          hProperties: {
            "data-callout": calloutType,
            ...(foldMarker === "+" ? { open: true } : {}),
          },
        };
        node.children = [summaryNode, ...bodyChildren];
        return;
      }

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

/**
 * Converts fenced ```mermaid code blocks into `<Mermaid chart="..." />` MDX JSX elements
 * so Fumadocs renders real SVG diagrams instead of raw code blocks.
 */
export function remarkMermaidToComponent() {
  return (tree: MdastNode) => {
    visit(tree, "code", (node: MdastNode, index?: number, parent?: MdastNode) => {
      if (!parent || typeof index !== "number" || node.lang !== "mermaid") return;
      if (typeof node.value !== "string") return;

      const jsxNode: MdastNode = {
        type: "mdxJsxFlowElement",
        name: "Mermaid",
        attributes: [
          {
            type: "mdxJsxAttribute",
            name: "chart",
            value: node.value,
          },
        ],
        children: [],
      };

      parent.children?.splice(index, 1, jsxNode);
    });
  };
}
