import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export interface ContentNote {
  id: string;
  title: string;
  description: string;
  stem: string;
  topic: string;
  topicId: string;
  type: string;
  status: string;
  levels: string[];
  aliases: string[];
  relPath: string;
  filePath: string;
  docsUrl: string;
  isSource: boolean;
  frontmatter: Record<string, unknown>;
  body: string;
  headings: Set<string>;
  contentHash: string;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/c\+\+/g, "cpp")
    .replace(/c#/g, "csharp")
    .replace(/\.js\b/g, "js")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

export function headingToSlug(heading: string): string {
  return heading
    .replace(/#level\/\w+/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_~]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function extractHeadings(body: string): Set<string> {
  const headings = new Set<string>();
  let inFence = false;
  for (const line of body.split("\n")) {
    if (/^(?:>\s*)*(?:```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^#{1,6}\s+(.+)$/.exec(line);
    if (m) {
      const raw = m[1].replace(/#level\/\w+/g, "").trim();
      headings.add(raw.toLowerCase());
      headings.add(headingToSlug(raw));
    }
  }
  return headings;
}

function walkMdx(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMdx(full));
    } else if (entry.isFile() && entry.name.endsWith(".mdx")) {
      results.push(full);
    }
  }
  return results.sort();
}

export function getRepoRoot(): string {
  let cur = process.cwd();
  while (cur !== path.dirname(cur)) {
    if (fs.existsSync(path.join(cur, "pnpm-workspace.yaml"))) {
      return cur;
    }
    cur = path.dirname(cur);
  }
  return process.cwd();
}

export function computeDocsUrl(relPath: string, isSource: boolean): string {
  const withoutExt = relPath.replace(/\.mdx$/, "");
  if (isSource) {
    return `/docs/sources/${slugify(path.basename(withoutExt))}`;
  }
  const segments = withoutExt.split(/[\\/]/).map((seg) => encodeURIComponent(seg));
  // Fumadocs maps index / _Topic to its path; keep exact relative path matching Fumadocs loader
  return `/docs/${segments.join("/")}`;
}

export interface ContentRegistry {
  notes: ContentNote[];
  sources: ContentNote[];
  byId: Map<string, ContentNote>;
  byTitle: Map<string, ContentNote>;
  resolveWikilink: (target: string) => { note: ContentNote | null; anchor: string | null; url: string | null };
}

export function loadContentRegistry(repoRoot = getRepoRoot()): ContentRegistry {
  const notesDir = path.join(repoRoot, "content", "notes");
  const sourcesDir = path.join(repoRoot, "content", "sources");

  const notes: ContentNote[] = [];
  const sources: ContentNote[] = [];
  const byId = new Map<string, ContentNote>();
  const byTitle = new Map<string, ContentNote>();

  const ingestDir = (baseDir: string, isSource: boolean) => {
    for (const filePath of walkMdx(baseDir)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = matter(raw);
      const fm = parsed.data as Record<string, unknown>;
      const relPath = path.relative(baseDir, filePath).replace(/\\/g, "/");
      const stem = path.basename(filePath, ".mdx");
      const topic = isSource ? "Sources" : relPath.split("/")[0];
      // The renamed Saffron project keeps its original progress namespace.
      const topicId = topic === "Saffron" ? "job-board" : slugify(topic);
      const id = typeof fm.id === "string" && fm.id.trim() ? fm.id.trim() : "";
      const title = typeof fm.title === "string" && fm.title.trim() ? fm.title.trim() : stem.replace(/^_/, "");
      const description = typeof fm.description === "string" ? fm.description : "";
      const type = typeof fm.type === "string" ? fm.type : "concept";
      const status = typeof fm.status === "string" ? fm.status : "draft";
      const levels = Array.isArray(fm.levels) ? fm.levels.map(String) : [];
      const aliases = Array.isArray(fm.aliases) ? fm.aliases.map(String) : [];
      const contentHash = crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);

      const note: ContentNote = {
        id,
        title,
        description,
        stem,
        topic,
        topicId,
        type,
        status,
        levels,
        aliases,
        relPath,
        filePath,
        docsUrl: computeDocsUrl(relPath, isSource),
        isSource,
        frontmatter: fm,
        body: parsed.content,
        headings: extractHeadings(parsed.content),
        contentHash,
      };

      if (isSource) sources.push(note);
      else notes.push(note);

      if (id) byId.set(id, note);
      byTitle.set(stem.toLowerCase(), note);
      byTitle.set(title.toLowerCase(), note);
      for (const alias of aliases) {
        if (!byTitle.has(alias.toLowerCase())) {
          byTitle.set(alias.toLowerCase(), note);
        }
      }
    }
  };

  ingestDir(notesDir, false);
  ingestDir(sourcesDir, true);

  const resolveWikilink = (rawTarget: string) => {
    const cleaned = rawTarget.replace(/\\\|/g, "|").split("|")[0].trim();
    const [noteName, rawAnchor] = cleaned.split("#");
    const key = noteName.trim().toLowerCase();
    if (key === "index" || key === "home") {
      return { note: null, anchor: null, url: "/" };
    }
    const note = byTitle.get(key) ?? null;
    if (!note) {
      return { note: null, anchor: rawAnchor?.trim() || null, url: null };
    }
    const anchorSlug = rawAnchor?.trim() ? headingToSlug(rawAnchor.trim()) : null;
    const url = anchorSlug ? `${note.docsUrl}#${anchorSlug}` : note.docsUrl;
    return { note, anchor: rawAnchor?.trim() || null, url };
  };

  return { notes, sources, byId, byTitle, resolveWikilink };
}
