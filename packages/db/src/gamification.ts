/**
 * Pure server-side gamification rules for Break Point Play:
 * - XP & level progression
 * - Daily streak computation
 * - FSRS-inspired spaced repetition scheduler (ratings 1=Again, 2=Hard, 3=Good, 4=Easy)
 * - Achievement catalog & daily quest definitions
 */

export interface SrsState {
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  state: "new" | "learning" | "review" | "relearning";
  dueAt: Date;
  lastReviewedAt: Date | null;
}

export type RecallRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export function scheduleNextSrs(prev: SrsState | null, rating: RecallRating, now = new Date()): SrsState {
  const current: SrsState = prev ?? {
    stability: 0,
    difficulty: 5,
    reps: 0,
    lapses: 0,
    state: "new",
    dueAt: now,
    lastReviewedAt: null,
  };

  // Clamp difficulty in [1, 10]
  const diffDelta = rating === 1 ? 1.0 : rating === 2 ? 0.35 : rating === 3 ? -0.15 : -0.5;
  const nextDifficulty = Math.min(10, Math.max(1, Number((current.difficulty + diffDelta).toFixed(2))));

  if (rating === 1) {
    // Again: reset short-term interval to 10 minutes
    return {
      stability: Math.max(0.5, Number((current.stability * 0.4).toFixed(2))),
      difficulty: nextDifficulty,
      reps: current.reps,
      lapses: current.lapses + 1,
      state: current.reps === 0 ? "learning" : "relearning",
      dueAt: new Date(now.getTime() + 10 * MINUTE_MS),
      lastReviewedAt: now,
    };
  }

  let nextStability: number;
  if (current.reps === 0 || current.stability <= 0) {
    // Initial interval in days
    nextStability = rating === 2 ? 0.5 : rating === 3 ? 1 : 4;
  } else {
    const ease = Math.max(1.25, 2.8 - nextDifficulty * 0.14);
    const ratingMult = rating === 2 ? 0.75 : rating === 3 ? 1.0 : 1.35;
    nextStability = Math.min(365, Math.max(1, Number((current.stability * ease * ratingMult).toFixed(2))));
  }

  return {
    stability: nextStability,
    difficulty: nextDifficulty,
    reps: current.reps + 1,
    lapses: current.lapses,
    state: "review",
    dueAt: new Date(now.getTime() + Math.round(nextStability * DAY_MS)),
    lastReviewedAt: now,
  };
}

/**
 * Progressive level curve: Level 1 at 0 XP, Level 2 at 100 XP, Level 3 at 250 XP, etc.
 */
export function computeLevelFromXp(xpTotal: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  let level = 1;
  let threshold = 0;
  let step = 100;

  while (xpTotal >= threshold + step) {
    threshold += step;
    level++;
    step = Math.round(100 * Math.pow(1.25, level - 1) / 10) * 10;
  }

  const currentLevelXp = xpTotal - threshold;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / step) * 100));
  return { level, currentLevelXp, nextLevelXp: step, progressPercent };
}

export function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function computeNextStreak(
  lastActiveDate: string | null,
  currentStreak: number,
  longestStreak: number,
  todayKey = getUtcDateKey(),
): { currentStreak: number; longestStreak: number; lastActiveDate: string } {
  if (lastActiveDate === todayKey) {
    return { currentStreak, longestStreak, lastActiveDate: todayKey };
  }

  let nextStreak = 1;
  if (lastActiveDate) {
    const prevTime = Date.parse(`${lastActiveDate}T00:00:00Z`);
    const todayTime = Date.parse(`${todayKey}T00:00:00Z`);
    const diffDays = Math.round((todayTime - prevTime) / DAY_MS);
    if (diffDays === 1) {
      nextStreak = currentStreak + 1;
    }
  }

  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(longestStreak, nextStreak),
    lastActiveDate: todayKey,
  };
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first-breakpoint",
    title: "First Breakpoint",
    description: "Complete your very first challenge.",
    icon: "⚡",
    xpBonus: 25,
  },
  {
    id: "recall-adept",
    title: "Memory Trace",
    description: "Answer 10 challenges correctly.",
    icon: "🧠",
    xpBonus: 50,
  },
  {
    id: "scholar",
    title: "Codex Scholar",
    description: "Mark 5 MDX lessons completed.",
    icon: "📚",
    xpBonus: 50,
  },
  {
    id: "streak-3",
    title: "3-Day Momentum",
    description: "Maintain a 3-day learning streak.",
    icon: "🔥",
    xpBonus: 75,
  },
  {
    id: "boss-slayer",
    title: "Boss Slayer",
    description: "Defeat a boss challenge in Battle Arena.",
    icon: "🏆",
    xpBonus: 100,
  },
  {
    id: "level-5",
    title: "Staff Debugger",
    description: "Reach Level 5 in Break Point Play.",
    icon: "💎",
    xpBonus: 150,
  },
];

export interface DailyQuestTemplate {
  key: string;
  kind: "daily" | "weekly";
  title: string;
  target: number;
  rewardXp: number;
  rule: {
    event: "correct_challenge" | "interview_recall" | "game_mcq" | "lesson_complete";
    difficulty?: string[];
  };
}

export const DAILY_QUEST_TEMPLATES: DailyQuestTemplate[] = [
  {
    key: "daily-5-correct",
    kind: "daily",
    title: "Complete 5 challenges accurately",
    target: 5,
    rewardXp: 50,
    rule: { event: "correct_challenge" },
  },
  {
    key: "daily-3-recall",
    kind: "daily",
    title: "Review 3 interview recall cards",
    target: 3,
    rewardXp: 40,
    rule: { event: "interview_recall" },
  },
  {
    key: "daily-1-lesson",
    kind: "daily",
    title: "Finish 1 MDX lesson in the Codex",
    target: 1,
    rewardXp: 35,
    rule: { event: "lesson_complete" },
  },
];
