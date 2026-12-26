import { defineConfig } from "fumadocs-mdx/config";
import {
  loadContentRegistry,
  remarkLevelTags,
  remarkMermaidToComponent,
  remarkObsidianCallouts,
  remarkObsidianWikilinks,
} from "@break-point/content-sdk";

const registry = loadContentRegistry();

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: {
      fallbackLanguage: "text",
    },
    remarkPlugins: [
      remarkMermaidToComponent,
      remarkObsidianWikilinks((target) => {
        const resolved = registry.resolveWikilink(target);
        return { url: resolved.url };
      }),
      remarkObsidianCallouts,
      remarkLevelTags,
    ],
  },
});
