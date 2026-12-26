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

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

function resolveDbUrl(): string {
  const envUrl = process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim();
  if (envUrl) {
    if (envUrl.startsWith("file:")) {
      const filePath = envUrl.slice("file:".length);
      fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
    }
    return envUrl;
  }

  // Local dev default: embedded SQLite file inside apps/game/data/break-point.db
  const dataDir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.resolve(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  return `file:${path.join(dataDir, "break-point.db")}`;
}

function resolveDbAuthToken(): string | undefined {
  return process.env.DATABASE_AUTH_TOKEN?.trim() || process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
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

/**
 * Batched catalog seeding (~25 SQL statements total instead of 2,000+)
 * so first-boot auto-seeding completes in <2s even over HTTP to free Turso SQLite on Vercel.
 */
async function seedCatalogIfNeeded(db: BreakPointDb) {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(challenges);

  if (Number(count) === manifest.challenges.length) {
    return;
  }

  const now = new Date();
  const validLessonIds = new Set(manifest.lessons.map((l) => l.id));

  await db.transaction(async (tx) => {
    for (const batch of chunk(manifest.topics, 100)) {
      await tx
        .insert(topics)
        .values(
          batch.map((t) => ({
            id: t.id,
            title: t.title,
            folder: t.folder,
            docsUrl: t.docsUrl,
            orderIndex: t.orderIndex,
            lessonCount: t.lessonCount,
            interviewCount: t.interviewCount,
            gameCount: t.gameCount,
            updatedAt: now,
          })),
        )
        .onConflictDoUpdate({
          target: topics.id,
          set: {
            title: sql`excluded.title`,
            folder: sql`excluded.folder`,
            docsUrl: sql`excluded.docs_url`,
            orderIndex: sql`excluded.order_index`,
            lessonCount: sql`excluded.lesson_count`,
            interviewCount: sql`excluded.interview_count`,
            gameCount: sql`excluded.game_count`,
            updatedAt: now,
          },
        });
    }

    for (const batch of chunk(manifest.lessons, 100)) {
      await tx
        .insert(lessons)
        .values(
          batch.map((l) => ({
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
            updatedAt: now,
          })),
        )
        .onConflictDoUpdate({
          target: lessons.id,
          set: {
            topicId: sql`excluded.topic_id`,
            title: sql`excluded.title`,
            description: sql`excluded.description`,
            type: sql`excluded.type`,
            status: sql`excluded.status`,
            levels: sql`excluded.levels`,
            relPath: sql`excluded.rel_path`,
            docsUrl: sql`excluded.docs_url`,
            orderIndex: sql`excluded.order_index`,
            contentHash: sql`excluded.content_hash`,
            isActive: true,
            updatedAt: now,
          },
        });
    }

    for (const batch of chunk(manifest.journeys, 100)) {
      await tx
        .insert(journeys)
        .values(
          batch.map((j) => ({
            id: j.id,
            slug: j.slug,
            title: j.title,
            topicId: j.topicId,
            kind: j.kind,
            updatedAt: now,
          })),
        )
        .onConflictDoUpdate({
          target: journeys.id,
          set: {
            slug: sql`excluded.slug`,
            title: sql`excluded.title`,
            topicId: sql`excluded.topic_id`,
            kind: sql`excluded.kind`,
            updatedAt: now,
          },
        });
    }

    const allNodes = manifest.journeys.flatMap((j) =>
      j.nodes.map((n) => ({
        id: n.id,
        journeyId: j.id,
        nodeType: n.nodeType,
        refId: n.refId,
        title: n.title,
        docsUrl: n.docsUrl,
        orderIndex: n.orderIndex,
      })),
    );
    for (const batch of chunk(allNodes, 100)) {
      await tx
        .insert(journeyNodes)
        .values(batch)
        .onConflictDoUpdate({
          target: journeyNodes.id,
          set: {
            nodeType: sql`excluded.node_type`,
            refId: sql`excluded.ref_id`,
            title: sql`excluded.title`,
            docsUrl: sql`excluded.docs_url`,
            orderIndex: sql`excluded.order_index`,
          },
        });
    }

    for (const batch of chunk(manifest.challenges, 100)) {
      await tx
        .insert(challenges)
        .values(
          batch.map((ch) => ({
            id: ch.id,
            sourceType: ch.sourceType,
            topicId: ch.topicId,
            lessonId: ch.lessonId && validLessonIds.has(ch.lessonId) ? ch.lessonId : null,
            lessonAnchor: ch.lessonAnchor,
            docsUrl: ch.docsUrl,
            difficulty: ch.difficulty,
            xpReward: ch.xpReward,
            promptJson:
              ch.sourceType === "game_mcq"
                ? { prompt: ch.prompt, code: ch.code ?? null, options: ch.options ?? [] }
                : { prompt: ch.prompt },
            answerJson:
              ch.sourceType === "game_mcq"
                ? { answerIndex: ch.answerIndex, explanation: ch.explanation }
                : { answerMarkdown: ch.answerMarkdown },
            gameId: ch.gameId ?? null,
            encounterId: ch.encounterId ?? null,
            contentHash: ch.contentHash,
            isActive: true,
            updatedAt: now,
          })),
        )
        .onConflictDoUpdate({
          target: challenges.id,
          set: {
            sourceType: sql`excluded.source_type`,
            topicId: sql`excluded.topic_id`,
            lessonId: sql`excluded.lesson_id`,
            lessonAnchor: sql`excluded.lesson_anchor`,
            docsUrl: sql`excluded.docs_url`,
            difficulty: sql`excluded.difficulty`,
            xpReward: sql`excluded.xp_reward`,
            promptJson: sql`excluded.prompt_json`,
            answerJson: sql`excluded.answer_json`,
            gameId: sql`excluded.game_id`,
            encounterId: sql`excluded.encounter_id`,
            contentHash: sql`excluded.content_hash`,
            isActive: true,
            updatedAt: now,
          },
        });
    }

    const activeIds = manifest.challenges.map((c) => c.id);
    if (activeIds.length > 0) {
      await tx
        .update(challenges)
        .set({ isActive: false, updatedAt: now })
        .where(notInArray(challenges.id, activeIds));
    }
  });
}

/**
 * Returns the SQLite/libSQL Drizzle instance, automatically running migrations
 * and batched catalog seeding on first boot.
 */
export async function getDb(): Promise<BreakPointDb> {
  if (dbInstance) return dbInstance;
  if (!initPromise) {
    initPromise = (async () => {
      const db = createDb(resolveDbUrl(), resolveDbAuthToken());
      await migrate(db, { migrationsFolder: findMigrationsFolder() });
      await seedCatalogIfNeeded(db);
      dbInstance = db;
      return db;
    })();
  }
  return initPromise;
}
