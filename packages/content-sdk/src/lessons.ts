import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { getRepoRoot, loadContentRegistry } from "./registry.ts";

export interface LessonDetail {
  id: string;
  title: string;
  description: string;
  topic: string;
  topicId: string;
  type: string;
  levels: string[];
  docsUrl: string;
  markdown: string;
  links?: Record<string, string>;
}

let cachedRegistry: ReturnType<typeof loadContentRegistry> | null = null;

function getCachedRegistry() {
  if (!cachedRegistry) {
    cachedRegistry = loadContentRegistry(getRepoRoot());
  }
  return cachedRegistry;
}

/**
 * Loads an MDX lesson by its immutable frontmatter `id` (e.g. `javascript/values-and-types`)
 * for the in-game Lesson Drawer. Strips frontmatter and cleans Obsidian nav footers.
 */
export function getLessonById(lessonId: string): LessonDetail | null {
  const registry = getCachedRegistry();
  const note = registry.byId.get(lessonId);
  if (!note) return null;

  const raw = fs.readFileSync(note.filePath, "utf8");
  const parsed = matter(raw);
  // Strip trailing Obsidian [!lesson-nav] footer and MDX comments for clean drawer reading
  const cleaned = parsed.content
    .replace(/\n\n> \[!lesson-nav\][\s\S]*$/m, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .trim();

  return {
    id: note.id,
    title: note.title,
    description: note.description,
    topic: note.topic,
    topicId: note.topicId,
    type: note.type,
    levels: note.levels,
    docsUrl: note.docsUrl,
    markdown: cleaned,
    links: lessonLinks(cleaned, registry),
  };
}

/**
 * Counts how many challenges in the generated manifest reference each lessonId.
 */
export function getLessonChallengeCounts(repoRoot = getRepoRoot()): Record<string, number> {
  const manifestPath = path.join(repoRoot, "packages", "content-sdk", "generated", "manifest.json");
  if (!fs.existsSync(manifestPath)) return {};
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    challenges?: Array<{ lessonId: string | null }>;
  };
  const counts: Record<string, number> = {};
  for (const ch of manifest.challenges ?? []) {
    if (ch.lessonId) {
      counts[ch.lessonId] = (counts[ch.lessonId] ?? 0) + 1;
    }
  }
  return counts;
}

export function lessonLinks(markdown: string, registry: ReturnType<typeof loadContentRegistry>) {
  const links: Record<string, string> = {};
  for (const match of markdown.matchAll(/\[\[([^\]\n]+)\]\]/g)) {
    const [target] = match[1].replace(/\\\|/g, "|").split("|");
    const { url } = registry.resolveWikilink(target);
    if (url) links[target] = url;
  }
  return links;
}
