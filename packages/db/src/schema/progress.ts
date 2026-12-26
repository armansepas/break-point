import {
  sqliteTable,
  text,
  integer,
  real,
  primaryKey,
  index,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth.ts";
import { challenges, journeys, lessons } from "./catalog.ts";

export const userProfiles = sqliteTable("user_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  displayName: text("display_name"),
  xpTotal: integer("xp_total").notNull().default(0),
  level: integer("level").notNull().default(1),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActiveDate: text("last_active_date"), // YYYY-MM-DD
  timezone: text("timezone").notNull().default("UTC"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const userLessonProgress = sqliteTable(
  "user_lesson_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("reading"), // 'unread' | 'reading' | 'completed'
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    lastVisitedAt: integer("last_visited_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

export const userJourneyProgress = sqliteTable(
  "user_journey_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    journeyId: text("journey_id")
      .notNull()
      .references(() => journeys.id, { onDelete: "cascade" }),
    completedNodes: integer("completed_nodes").notNull().default(0),
    totalNodes: integer("total_nodes").notNull().default(0),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.userId, t.journeyId] })],
);

export const userChallengeAttempts = sqliteTable(
  "user_challenge_attempts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    challengeId: text("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    isCorrect: integer("is_correct", { mode: "boolean" }).notNull(),
    selfRating: integer("self_rating"), // 1=Again, 2=Hard, 3=Good, 4=Easy
    xpAwarded: integer("xp_awarded").notNull().default(0),
    responseMs: integer("response_ms"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("idx_attempts_user_challenge").on(t.userId, t.challengeId)],
);

/**
 * FSRS spaced-repetition scheduling state per (user, challenge).
 */
export const userChallengeSrs = sqliteTable(
  "user_challenge_srs",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    challengeId: text("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    stability: real("stability").notNull().default(0),
    difficulty: real("difficulty").notNull().default(5),
    reps: integer("reps").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    state: text("state").notNull().default("new"), // 'new' | 'learning' | 'review' | 'relearning'
    dueAt: integer("due_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    lastReviewedAt: integer("last_reviewed_at", { mode: "timestamp_ms" }),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.challengeId] }),
    index("idx_srs_user_due").on(t.userId, t.dueAt),
  ],
);

export const userQuests = sqliteTable("user_quests", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // 'daily' | 'weekly' | 'topic_sprint'
  title: text("title").notNull(),
  ruleJson: text("rule_json", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
  progress: integer("progress").notNull().default(0),
  target: integer("target").notNull(),
  rewardXp: integer("reward_xp").notNull().default(50),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  claimedAt: integer("claimed_at", { mode: "timestamp_ms" }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const userAchievements = sqliteTable(
  "user_achievements",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    achievementId: text("achievement_id").notNull(),
    unlockedAt: integer("unlocked_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.userId, t.achievementId] })],
);

export const xpLedger = sqliteTable(
  "xp_ledger",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    delta: integer("delta").notNull(),
    reason: text("reason").notNull(),
    refId: text("ref_id"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("idx_xp_ledger_user_created").on(t.userId, t.createdAt)],
);

// Independent, append-only adventure journal. Never overwrite classic XP or reviews.
export const adventureMarks = sqliteTable(
  "adventure_marks",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    mark: text("mark").notNull(),
    earnedAt: integer("earned_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.mark] })],
);
