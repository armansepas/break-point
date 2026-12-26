import { compile } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { loadContentRegistry, getRepoRoot } from "./registry.ts";
import { parseGameNote } from "./parsers/game.ts";
import { parseInterviewNote } from "./parsers/interview.ts";
import {
  remarkObsidianCallouts,
  remarkObsidianWikilinks,
  remarkLevelTags,
} from "./remark/obsidian.ts";

async function main() {
  const repoRoot = getRepoRoot();
  const registry = loadContentRegistry(repoRoot);
  const allNotes = [...registry.notes, ...registry.sources];

  const errors: string[] = [];
  const warnings: string[] = [];
  const seenIds = new Map<string, string>();
  const seenChallengeIds = new Set<string>();

  for (const note of allNotes) {
    // 1. Stable ID & Title check
    if (!note.id) {
      errors.push(`${note.relPath}: missing required frontmatter 'id'`);
    } else if (seenIds.has(note.id)) {
      errors.push(`${note.relPath}: duplicate id '${note.id}' (already used by ${seenIds.get(note.id)})`);
    } else {
      seenIds.set(note.id, note.relPath);
    }

    if (!note.title) {
      errors.push(`${note.relPath}: missing required frontmatter 'title'`);
    }

    // 2. Real MDX v3 compilation check
    try {
      await compile(note.body, {
        remarkPlugins: [
          remarkGfm,
          remarkObsidianWikilinks((target) => {
            const r = registry.resolveWikilink(target);
            return { url: r.url };
          }),
          remarkObsidianCallouts,
          remarkLevelTags,
        ],
      });
    } catch (err) {
      errors.push(`${note.relPath}: MDX compile error — ${(err as Error).message.split("\n")[0]}`);
    }

    // 3. Game cartridge validation
    if (note.type === "game") {
      const parsed = parseGameNote(note, registry);
      if (parsed) {
        errors.push(...parsed.errors);
        for (const ch of parsed.challenges) {
          if (seenChallengeIds.has(ch.id)) {
            errors.push(`${note.relPath}: global duplicate challenge id '${ch.id}'`);
          }
          seenChallengeIds.add(ch.id);
        }
      }
    }

    // 4. Interview bank challenge ID uniqueness
    if (note.type === "interview") {
      const parsed = parseInterviewNote(note, registry);
      for (const ch of parsed) {
        if (seenChallengeIds.has(ch.id)) {
          errors.push(`${note.relPath}: duplicate interview challenge id '${ch.id}'`);
        }
        seenChallengeIds.add(ch.id);
        if (!ch.lessonId) {
          warnings.push(`${note.relPath}: challenge '${ch.id}' has unresolved Learn-it link`);
        }
      }
    }
  }

  console.log(
    `Validated ${registry.notes.length} notes + ${registry.sources.length} sources (${seenChallengeIds.size} game/interview challenges).`,
  );
  if (warnings.length > 0) {
    console.log(`Warnings (${warnings.length}):`);
    for (const w of warnings.slice(0, 15)) console.log(`  ⚠ ${w}`);
    if (warnings.length > 15) console.log(`  ... and ${warnings.length - 15} more warnings`);
  }
  if (errors.length > 0) {
    console.error(`Errors (${errors.length}):`);
    for (const e of errors.slice(0, 40)) console.error(`  ✗ ${e}`);
    if (errors.length > 40) console.error(`  ... and ${errors.length - 40} more errors`);
    process.exit(1);
  }
  console.log("✓ All MDX files, IDs, and game schemas passed validation.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
