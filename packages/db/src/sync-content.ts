import fs from "node:fs";
import path from "node:path";
import { notInArray } from "drizzle-orm";
import { getRepoRoot, type ContentManifest } from "@break-point/content-sdk";
import { createDb } from "./client.ts";
import { topics, lessons, journeys, journeyNodes, challenges } from "./schema/index.ts";

async function main() {
  const repoRoot = getRepoRoot();
  const manifestPath = path.join(repoRoot, "packages", "content-sdk", "generated", "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    throw new Error("manifest.json not found. Run `pnpm content:manifest` first.");
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as ContentManifest;
  const dbUrl = process.env.DATABASE_URL ?? `file:${path.join(repoRoot, "local.db")}`;
  const db = createDb(dbUrl);

  await db.transaction(async (tx) => {
    for (const t of manifest.topics) {
      await tx
        .insert(topics)
        .values({
          id: t.id,
          title: t.title,
          folder: t.folder,
          docsUrl: t.docsUrl,
          orderIndex: t.orderIndex,
          lessonCount: t.lessonCount,
          interviewCount: t.interviewCount,
          gameCount: t.gameCount,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: topics.id,
          set: {
            title: t.title,
            folder: t.folder,
            docsUrl: t.docsUrl,
            orderIndex: t.orderIndex,
            lessonCount: t.lessonCount,
            interviewCount: t.interviewCount,
            gameCount: t.gameCount,
            updatedAt: new Date(),
          },
        });
    }

    for (const l of manifest.lessons) {
      await tx
        .insert(lessons)
        .values({
          id: l.id,
          topicId: l.topicId,
          title: l.title,
          description: l.description,
          type: l.type,
          status: l.status,
          levels: l.levels,
          relPath: l.relPath,
          docsUrl: l.docsUrl,
          orderIndex: l.orderIndex,
          contentHash: l.contentHash,
          isActive: true,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: lessons.id,
          set: {
            topicId: l.topicId,
            title: l.title,
            description: l.description,
            type: l.type,
            status: l.status,
            levels: l.levels,
            relPath: l.relPath,
            docsUrl: l.docsUrl,
            orderIndex: l.orderIndex,
            contentHash: l.contentHash,
            isActive: true,
            updatedAt: new Date(),
          },
        });
    }

    for (const j of manifest.journeys) {
      await tx
        .insert(journeys)
        .values({
          id: j.id,
          slug: j.slug,
          title: j.title,
          topicId: j.topicId,
          kind: j.kind,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: journeys.id,
          set: {
            slug: j.slug,
            title: j.title,
            topicId: j.topicId,
            kind: j.kind,
            updatedAt: new Date(),
          },
        });

      for (const n of j.nodes) {
        await tx
          .insert(journeyNodes)
          .values({
            id: n.id,
            journeyId: j.id,
            nodeType: n.nodeType,
            refId: n.refId,
            title: n.title,
            docsUrl: n.docsUrl,
            orderIndex: n.orderIndex,
          })
          .onConflictDoUpdate({
            target: journeyNodes.id,
            set: {
              nodeType: n.nodeType,
              refId: n.refId,
              title: n.title,
              docsUrl: n.docsUrl,
              orderIndex: n.orderIndex,
            },
          });
      }
    }

    const validLessonIds = new Set(manifest.lessons.map((l) => l.id));
    const activeChallengeIds: string[] = [];
    for (const ch of manifest.challenges) {
      activeChallengeIds.push(ch.id);
      const safeLessonId = ch.lessonId && validLessonIds.has(ch.lessonId) ? ch.lessonId : null;
      const promptJson =
        ch.sourceType === "game_mcq"
          ? { prompt: ch.prompt, code: ch.code ?? null, options: ch.options ?? [] }
          : { prompt: ch.prompt };
      const answerJson =
        ch.sourceType === "game_mcq"
          ? { answerIndex: ch.answerIndex, explanation: ch.explanation }
          : { answerMarkdown: ch.answerMarkdown };

      await tx
        .insert(challenges)
        .values({
          id: ch.id,
          sourceType: ch.sourceType,
          topicId: ch.topicId,
          lessonId: safeLessonId,
          lessonAnchor: ch.lessonAnchor,
          docsUrl: ch.docsUrl,
          difficulty: ch.difficulty,
          xpReward: ch.xpReward,
          promptJson,
          answerJson,
          gameId: ch.gameId ?? null,
          encounterId: ch.encounterId ?? null,
          contentHash: ch.contentHash,
          isActive: true,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: challenges.id,
          set: {
            sourceType: ch.sourceType,
            topicId: ch.topicId,
            lessonId: safeLessonId,
            lessonAnchor: ch.lessonAnchor,
            docsUrl: ch.docsUrl,
            difficulty: ch.difficulty,
            xpReward: ch.xpReward,
            promptJson,
            answerJson,
            gameId: ch.gameId ?? null,
            encounterId: ch.encounterId ?? null,
            contentHash: ch.contentHash,
            isActive: true,
            updatedAt: new Date(),
          },
        });
    }

    // Soft-disable retired challenges so historical attempts and XP stay intact
    if (activeChallengeIds.length > 0) {
      await tx
        .update(challenges)
        .set({ isActive: false, updatedAt: new Date() })
        .where(notInArray(challenges.id, activeChallengeIds));
    }
  });

  console.log(
    `Synced ${manifest.topics.length} topics, ${manifest.lessons.length} lessons, ${manifest.journeys.length} journeys, ${manifest.challenges.length} challenges to SQLite (${dbUrl.startsWith("file:") ? "local file" : "Turso"}).`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
