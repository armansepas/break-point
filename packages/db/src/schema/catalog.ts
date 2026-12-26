import { pgTable, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const topics = pgTable("topics", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  folder: text("folder").notNull(),
  docsUrl: text("docs_url").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  lessonCount: integer("lesson_count").notNull().default(0),
  interviewCount: integer("interview_count").notNull().default(0),
  gameCount: integer("game_count").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const lessons = pgTable("lessons", {
  id: text("id").primaryKey(),
  topicId: text("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  type: text("type").notNull(),
  status: text("status").notNull().default("draft"),
  levels: text("levels").array().notNull().default([]),
  relPath: text("rel_path").notNull(),
  docsUrl: text("docs_url").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  contentHash: text("content_hash").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const journeys = pgTable("journeys", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  topicId: text("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  kind: text("kind").notNull().default("topic"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const journeyNodes = pgTable("journey_nodes", {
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

export const challenges = pgTable("challenges", {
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
  promptJson: jsonb("prompt_json").notNull(), // safe to ship to clients (prompt, code, options)
  answerJson: jsonb("answer_json").notNull(), // server-only (answerIndex, explanation, answerMarkdown)
  gameId: text("game_id"),
  encounterId: text("encounter_id"),
  contentHash: text("content_hash").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
