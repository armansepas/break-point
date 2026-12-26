import { defineConfig } from "fumadocs-mdx/config";
import {
  loadContentRegistry,
  remarkLevelTags,
  remarkMermaidToComponent,
  remarkObsidianCallouts,
  remarkObsidianWikilinks,
} from "@break-point/content-sdk";

const registry = loadContentRegistry();
const basePath = (process.env.NEXT_PUBLIC_DOCS_BASE_PATH || "").replace(/\/$/, "");

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: {
      fallbackLanguage: "text",
    },
    remarkPlugins: [
      remarkMermaidToComponent,
      remarkObsidianWikilinks((target) => {
        const resolved = registry.resolveWikilink(target);
        return { url: resolved.url ? `${basePath}${resolved.url}` : null };
      }),
      remarkObsidianCallouts,
      remarkLevelTags,
    ],
  },
});
