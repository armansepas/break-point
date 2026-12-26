import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const topics = sqliteTable("topics", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  folder: text("folder").notNull(),
  docsUrl: text("docs_url").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  lessonCount: integer("lesson_count").notNull().default(0),
  interviewCount: integer("interview_count").notNull().default(0),
  gameCount: integer("game_count").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const lessons = sqliteTable("lessons", {
  id: text("id").primaryKey(),
  topicId: text("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  type: text("type").notNull(),
  status: text("status").notNull().default("draft"),
  levels: text("levels", { mode: "json" }).$type<string[]>().notNull().default([]),
  relPath: text("rel_path").notNull(),
  docsUrl: text("docs_url").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  contentHash: text("content_hash").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const journeys = sqliteTable("journeys", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  topicId: text("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  kind: text("kind").notNull().default("topic"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const journeyNodes = sqliteTable("journey_nodes", {
  id: text("id").primaryKey(),
  journeyId: text("journey_id")
    .notNull()
    .references(() => journeys.id, { onDelete: "cascade" }),
  nodeType: text("node_type").notNull(),
  refId: text("ref_id").notNull(),
  title: text("title").notNull(),
  docsUrl: text("docs_url"),
  orderIndex: integer("order_index").notNull().default(0),
});

export const challenges = sqliteTable("challenges", {
  id: text("id").primaryKey(),
  sourceType: text("source_type").notNull(), // 'game_mcq' | 'interview_recall'
  topicId: text("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  lessonId: text("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
  lessonAnchor: text("lesson_anchor"),
  docsUrl: text("docs_url"),
  difficulty: text("difficulty").notNull(), // 'easy' | 'medium' | 'hard' | 'expert' | 'boss'
  xpReward: integer("xp_reward").notNull().default(10),
  promptJson: text("prompt_json", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
  answerJson: text("answer_json", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
  gameId: text("game_id"),
  encounterId: text("encounter_id"),
  contentHash: text("content_hash").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
