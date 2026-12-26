import fs from "node:fs";
import path from "node:path";
import { notInArray, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/libsql/migrator";
import {
  challenges,
  createDb,
  journeyNodes,
  journeys,
  lessons,
  topics,
  type BreakPointDb,
} from "@break-point/db";
import { manifest } from "./manifest";

let dbInstance: BreakPointDb | null = null;
let initPromise: Promise<BreakPointDb> | null = null;

function resolveDbUrl(): string {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0) {
    const raw = process.env.DATABASE_URL.trim();
    if (raw.startsWith("file:")) {
      const filePath = raw.slice("file:".length);
      fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
    }
    return raw;
  }

  // Default: embedded SQLite database living directly inside the app (or mounted /data volume)
  const dataDir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.resolve(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  return `file:${path.join(dataDir, "break-point.db")}`;
}

function findMigrationsFolder(): string {
  const candidates = [
    path.resolve(process.cwd(), "drizzle"),
    path.resolve(process.cwd(), "../../packages/db/drizzle"),
    path.resolve(process.cwd(), "packages/db/drizzle"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "meta", "_journal.json"))) {
      return dir;
    }
  }
  throw new Error(`Could not locate Drizzle migrations folder. Checked: ${candidates.join(", ")}`);
}

async function seedCatalogIfNeeded(db: BreakPointDb) {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(challenges);

  // Fast-path skip if catalog is already synced with the same challenge count
  if (Number(count) === manifest.challenges.length) {
    return;
  }

  const validLessonIds = new Set(manifest.lessons.map((l) => l.id));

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

    const activeIds: string[] = [];
    for (const ch of manifest.challenges) {
      activeIds.push(ch.id);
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

    if (activeIds.length > 0) {
      await tx
        .update(challenges)
        .set({ isActive: false, updatedAt: new Date() })
        .where(notInArray(challenges.id, activeIds));
    }
  });
}

/**
 * Returns the app-embedded SQLite Drizzle instance, automatically running migrations
 * and syncing all 32 topics, 701 lessons, and 1,200 challenges on first boot.
 */
export async function getDb(): Promise<BreakPointDb> {
  if (dbInstance) return dbInstance;
  if (!initPromise) {
    initPromise = (async () => {
      const db = createDb(resolveDbUrl(), process.env.DATABASE_AUTH_TOKEN);
      await migrate(db, { migrationsFolder: findMigrationsFolder() });
      await seedCatalogIfNeeded(db);
      dbInstance = db;
      return db;
    })();
  }
  return initPromise;
}
