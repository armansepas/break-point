import {
  pgTable,
  text,
  integer,
  boolean,
  real,
  timestamp,
  jsonb,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";
import { user } from "./auth.ts";
import { challenges, journeys, lessons } from "./catalog.ts";

export const userProfiles = pgTable("user_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  displayName: text("display_name"),
  xpTotal: integer("xp_total").notNull().default(0),
  level: integer("level").notNull().default(1),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActiveDate: text("last_active_date"), // YYYY-MM-DD in user's timezone
  timezone: text("timezone").notNull().default("UTC"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const userLessonProgress = pgTable(
  "user_lesson_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("reading"), // 'unread' | 'reading' | 'completed'
    completedAt: timestamp("completed_at"),
    lastVisitedAt: timestamp("last_visited_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

export const userJourneyProgress = pgTable(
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
    completedAt: timestamp("completed_at"),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.journeyId] })],
);

export const userChallengeAttempts = pgTable(
  "user_challenge_attempts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    challengeId: text("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    isCorrect: boolean("is_correct").notNull(),
    selfRating: integer("self_rating"), // 1=Again, 2=Hard, 3=Good, 4=Easy (for interview recall)
    xpAwarded: integer("xp_awarded").notNull().default(0),
    responseMs: integer("response_ms"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("idx_attempts_user_challenge").on(t.userId, t.challengeId)],
);

/**
 * FSRS spaced-repetition scheduling state per (user, challenge).
 * Powers the dynamic Daily Review Queue across all game MCQs and interview recall cards.
 */
export const userChallengeSrs = pgTable(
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
    dueAt: timestamp("due_at").notNull().defaultNow(),
    lastReviewedAt: timestamp("last_reviewed_at"),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.challengeId] }),
    index("idx_srs_user_due").on(t.userId, t.dueAt),
  ],
);

export const userQuests = pgTable("user_quests", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // 'daily' | 'weekly' | 'topic_sprint'
  title: text("title").notNull(),
  ruleJson: jsonb("rule_json").notNull(),
  progress: integer("progress").notNull().default(0),
  target: integer("target").notNull(),
  rewardXp: integer("reward_xp").notNull().default(50),
  expiresAt: timestamp("expires_at").notNull(),
  claimedAt: timestamp("claimed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userAchievements = pgTable(
  "user_achievements",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    achievementId: text("achievement_id").notNull(),
    unlockedAt: timestamp("unlocked_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.achievementId] })],
);

export const xpLedger = pgTable(
  "xp_ledger",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    delta: integer("delta").notNull(),
    reason: text("reason").notNull(), // 'challenge' | 'quest_claim' | 'boss_clear' | 'streak_bonus'
    refId: text("ref_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("idx_xp_ledger_user_created").on(t.userId, t.createdAt)],
);
