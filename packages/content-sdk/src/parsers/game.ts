import crypto from "node:crypto";
import type { ContentNote, ContentRegistry } from "../registry.ts";
import { GameCartridgeSchema, type GameCartridge, type ManifestChallenge } from "../schemas.ts";

export interface ParsedGameResult {
  cartridge: GameCartridge;
  challenges: ManifestChallenge[];
  errors: string[];
}

export function parseGameNote(
  note: ContentNote,
  registry: ContentRegistry,
): ParsedGameResult | null {
  if (note.type !== "game") return null;
  const errors: string[] = [];

  const jsonMatch = /```json\s*\n([\s\S]*?)\n```/.exec(note.body);
  if (!jsonMatch) {
    return {
      cartridge: { schema_version: 1, game_id: note.id, title: note.title, topic: note.topic, encounters: [] },
      challenges: [],
      errors: [`${note.relPath}: missing \`\`\`json cartridge block`],
    };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonMatch[1]);
  } catch (err) {
    return {
      cartridge: { schema_version: 1, game_id: note.id, title: note.title, topic: note.topic, encounters: [] },
      challenges: [],
      errors: [`${note.relPath}: invalid JSON — ${(err as Error).message}`],
    };
  }

  const result = GameCartridgeSchema.safeParse(parsedJson);
  if (!result.success) {
    return {
      cartridge: { schema_version: 1, game_id: note.id, title: note.title, topic: note.topic, encounters: [] },
      challenges: [],
      errors: result.error.issues.map((iss) => `${note.relPath}: ${iss.path.join(".")}: ${iss.message}`),
    };
  }

  const cartridge = result.data;
  const seenChallengeIds = new Set<string>();
  const challenges: ManifestChallenge[] = [];

  for (const encounter of cartridge.encounters) {
    for (const ch of encounter.challenges) {
      if (seenChallengeIds.has(ch.id)) {
        errors.push(`${note.relPath}: duplicate challenge id "${ch.id}"`);
      }
      seenChallengeIds.add(ch.id);

      const linkTarget = ch.anchor ? `${ch.lesson}#${ch.anchor}` : ch.lesson;
      const resolved = registry.resolveWikilink(linkTarget);
      if (!resolved.note) {
        errors.push(`${note.relPath}: challenge "${ch.id}" references missing lesson "${ch.lesson}"`);
      }

      const contentHash = crypto
        .createHash("sha256")
        .update(JSON.stringify(ch))
        .digest("hex")
        .slice(0, 16);

      challenges.push({
        id: ch.id,
        sourceType: "game_mcq",
        topicId: note.topicId,
        lessonId: resolved.note?.id ?? null,
        lessonTitle: resolved.note?.title ?? ch.lesson,
        lessonAnchor: resolved.anchor,
        docsUrl: resolved.url,
        difficulty: ch.difficulty,
        xpReward: ch.xp,
        prompt: ch.prompt,
        hint: ch.hint,
        code: ch.code,
        options: ch.options,
        answerIndex: ch.answer,
        explanation: ch.explanation,
        gameId: cartridge.game_id,
        encounterId: encounter.id,
        contentHash,
      });
    }
  }

  return { cartridge, challenges, errors };
}
