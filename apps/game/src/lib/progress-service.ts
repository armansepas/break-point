import crypto from "node:crypto";
import { and, desc, eq, gt, lte, sql } from "drizzle-orm";
import {
  ACHIEVEMENTS,
  DAILY_QUEST_TEMPLATES,
  computeLevelFromXp,
  computeNextStreak,
  getUtcDateKey,
  scheduleNextSrs,
  userAchievements,
  userChallengeAttempts,
  userChallengeSrs,
  userLessonProgress,
  userProfiles,
  userQuests,
  xpLedger,
  type BreakPointDb,
  type RecallRating,
  type SrsState,
} from "@break-point/db";
import type { ManifestChallenge } from "@break-point/content-sdk";
import { getDb } from "./db";

export interface UserDashboardState {
  mode: "authenticated" | "guest";
  databaseConnected: boolean;
  user: { id: string; name: string; email: string } | null;
  profile: {
    xpTotal: number;
    level: number;
    currentLevelXp: number;
    nextLevelXp: number;
    progressPercent: number;
    currentStreak: number;
    longestStreak: number;
  };
  dueReviewsCount: number;
  completedLessonIds: string[];
  solvedChallengeIds: string[];
  quests: Array<{
    id: string;
    kind: string;
    title: string;
    progress: number;
    target: number;
    rewardXp: number;
    claimed: boolean;
    expiresAt: string;
  }>;
  unlockedAchievementIds: string[];
  recentXp: Array<{
    id: string;
    delta: number;
    reason: string;
    createdAt: string;
  }>;
}

export function getGuestDashboardState(databaseConnected: boolean): UserDashboardState {
  return {
    mode: "guest",
    databaseConnected,
    user: null,
    profile: {
      xpTotal: 0,
      level: 1,
      currentLevelXp: 0,
      nextLevelXp: 100,
      progressPercent: 0,
      currentStreak: 0,
      longestStreak: 0,
    },
    dueReviewsCount: 0,
    completedLessonIds: [],
    solvedChallengeIds: [],
    quests: DAILY_QUEST_TEMPLATES.map((q) => ({
      id: q.key,
      kind: q.kind,
      title: q.title,
      progress: 0,
      target: q.target,
      rewardXp: q.rewardXp,
      claimed: false,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    })),
    unlockedAchievementIds: [],
    recentXp: [],
  };
}

async function ensureProfileAndDailyQuests(
  db: BreakPointDb,
  userId: string,
  displayName?: string,
) {
  await db
    .insert(userProfiles)
    .values({
      userId,
      displayName: displayName ?? null,
    })
    .onConflictDoNothing();

  const now = new Date();
  const existing = await db
    .select()
    .from(userQuests)
    .where(and(eq(userQuests.userId, userId), gt(userQuests.expiresAt, now)));

  if (existing.length === 0) {
    const endOfDay = new Date(now);
    endOfDay.setUTCHours(23, 59, 59, 999);
    const dateKey = getUtcDateKey(now);

    for (const tpl of DAILY_QUEST_TEMPLATES) {
      await db
        .insert(userQuests)
        .values({
          id: `${userId}:${dateKey}:${tpl.key}`,
          userId,
          kind: tpl.kind,
          title: tpl.title,
          ruleJson: tpl.rule,
          progress: 0,
          target: tpl.target,
          rewardXp: tpl.rewardXp,
          expiresAt: endOfDay,
        })
        .onConflictDoNothing();
    }
  }
}

export async function getAuthenticatedDashboardState(user: {
  id: string;
  name: string;
  email: string;
}): Promise<UserDashboardState> {
  const db = await getDb();
  await ensureProfileAndDailyQuests(db, user.id, user.name);

  const now = new Date();
  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, user.id))
    .limit(1);

  const [dueRows, lessonRows, solvedRows, questRows, achRows, ledgerRows] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)` })
      .from(userChallengeSrs)
      .where(and(eq(userChallengeSrs.userId, user.id), lte(userChallengeSrs.dueAt, now))),
    db
      .select({ lessonId: userLessonProgress.lessonId })
      .from(userLessonProgress)
      .where(and(eq(userLessonProgress.userId, user.id), eq(userLessonProgress.status, "completed"))),
    db
      .selectDistinct({ challengeId: userChallengeAttempts.challengeId })
      .from(userChallengeAttempts)
      .where(and(eq(userChallengeAttempts.userId, user.id), eq(userChallengeAttempts.isCorrect, true))),
    db
      .select()
      .from(userQuests)
      .where(and(eq(userQuests.userId, user.id), gt(userQuests.expiresAt, now))),
    db
      .select({ achievementId: userAchievements.achievementId })
      .from(userAchievements)
      .where(eq(userAchievements.userId, user.id)),
    db
      .select()
      .from(xpLedger)
      .where(eq(xpLedger.userId, user.id))
      .orderBy(desc(xpLedger.createdAt))
      .limit(10),
  ]);

  const xpTotal = profile?.xpTotal ?? 0;
  const levelInfo = computeLevelFromXp(xpTotal);

  return {
    mode: "authenticated",
    databaseConnected: true,
    user,
    profile: {
      xpTotal,
      ...levelInfo,
      currentStreak: profile?.currentStreak ?? 0,
      longestStreak: profile?.longestStreak ?? 0,
    },
    dueReviewsCount: dueRows[0]?.count ?? 0,
    completedLessonIds: lessonRows.map((r) => r.lessonId),
    solvedChallengeIds: solvedRows.map((r) => r.challengeId),
    quests: questRows.map((q) => ({
      id: q.id,
      kind: q.kind,
      title: q.title,
      progress: q.progress,
      target: q.target,
      rewardXp: q.rewardXp,
      claimed: q.claimedAt !== null,
      expiresAt: q.expiresAt.toISOString(),
    })),
    unlockedAchievementIds: achRows.map((a) => a.achievementId),
    recentXp: ledgerRows.map((l) => ({
      id: l.id,
      delta: l.delta,
      reason: l.reason,
      createdAt: l.createdAt.toISOString(),
    })),
  };
}

export async function recordAuthenticatedSubmission(input: {
  userId: string;
  userName?: string;
  challenge: ManifestChallenge;
  isCorrect: boolean;
  rating: RecallRating;
  responseMs?: number;
}) {
  const db = await getDb();
  await ensureProfileAndDailyQuests(db, input.userId, input.userName);

  const now = new Date();
  const xpAwarded = input.isCorrect ? input.challenge.xpReward : 0;
  const newlyUnlocked: string[] = [];

  await db.transaction(async (tx) => {
    const attemptId = crypto.randomUUID();

    // 1. Append attempt
    await tx.insert(userChallengeAttempts).values({
      id: attemptId,
      userId: input.userId,
      challengeId: input.challenge.id,
      isCorrect: input.isCorrect,
      selfRating: input.rating,
      xpAwarded,
      responseMs: input.responseMs ?? null,
    });

    // 2. Update FSRS spaced-repetition card
    const [existingSrs] = await tx
      .select()
      .from(userChallengeSrs)
      .where(
        and(
          eq(userChallengeSrs.userId, input.userId),
          eq(userChallengeSrs.challengeId, input.challenge.id),
        ),
      )
      .limit(1);

    const prevState: SrsState | null = existingSrs
      ? {
          stability: existingSrs.stability,
          difficulty: existingSrs.difficulty,
          reps: existingSrs.reps,
          lapses: existingSrs.lapses,
          state: existingSrs.state as SrsState["state"],
          dueAt: existingSrs.dueAt,
          lastReviewedAt: existingSrs.lastReviewedAt,
        }
      : null;

    const nextSrs = scheduleNextSrs(prevState, input.rating, now);
    await tx
      .insert(userChallengeSrs)
      .values({
        userId: input.userId,
        challengeId: input.challenge.id,
        ...nextSrs,
      })
      .onConflictDoUpdate({
        target: [userChallengeSrs.userId, userChallengeSrs.challengeId],
        set: nextSrs,
      });

    // 3. Update profile XP, level, and daily streak
    const [profile] = await tx
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, input.userId))
      .limit(1);

    let nextXpTotal = (profile?.xpTotal ?? 0) + xpAwarded;
    const streak = input.isCorrect
      ? computeNextStreak(
          profile?.lastActiveDate ?? null,
          profile?.currentStreak ?? 0,
          profile?.longestStreak ?? 0,
          getUtcDateKey(now),
        )
      : {
          currentStreak: profile?.currentStreak ?? 0,
          longestStreak: profile?.longestStreak ?? 0,
          lastActiveDate: profile?.lastActiveDate ?? null,
        };

    if (xpAwarded > 0) {
      await tx.insert(xpLedger).values({
        id: crypto.randomUUID(),
        userId: input.userId,
        delta: xpAwarded,
        reason: "challenge",
        refId: attemptId,
      });
    }

    // 4. Advance active daily quests
    if (input.isCorrect) {
      const activeQuests = await tx
        .select()
        .from(userQuests)
        .where(and(eq(userQuests.userId, input.userId), gt(userQuests.expiresAt, now)));

      for (const q of activeQuests) {
        if (q.progress >= q.target) continue;
        const rule = q.ruleJson as { event?: string };
        const matches =
          rule.event === "correct_challenge" ||
          (rule.event === "interview_recall" && input.challenge.sourceType === "interview_recall") ||
          (rule.event === "game_mcq" && input.challenge.sourceType === "game_mcq");
        if (matches) {
          await tx
            .update(userQuests)
            .set({ progress: Math.min(q.target, q.progress + 1) })
            .where(eq(userQuests.id, q.id));
        }
      }
    }

    // 5. Evaluate achievements
    const existingAch = await tx
      .select({ id: userAchievements.achievementId })
      .from(userAchievements)
      .where(eq(userAchievements.userId, input.userId));
    const owned = new Set(existingAch.map((a) => a.id));

    const [{ correctCount }] = await tx
      .select({ correctCount: sql<number>`count(*)` })
      .from(userChallengeAttempts)
      .where(and(eq(userChallengeAttempts.userId, input.userId), eq(userChallengeAttempts.isCorrect, true)));

    const candidateChecks: Array<[string, boolean]> = [
      ["first-breakpoint", input.isCorrect && correctCount >= 1],
      ["recall-adept", correctCount >= 10],
      ["streak-3", streak.currentStreak >= 3],
      ["boss-slayer", input.isCorrect && input.challenge.difficulty === "boss"],
      ["level-5", computeLevelFromXp(nextXpTotal).level >= 5],
    ];

    for (const [achId, earned] of candidateChecks) {
      if (earned && !owned.has(achId)) {
        const def = ACHIEVEMENTS.find((a) => a.id === achId);
        await tx.insert(userAchievements).values({ userId: input.userId, achievementId: achId }).onConflictDoNothing();
        newlyUnlocked.push(achId);
        if (def) {
          nextXpTotal += def.xpBonus;
          await tx.insert(xpLedger).values({
            id: crypto.randomUUID(),
            userId: input.userId,
            delta: def.xpBonus,
            reason: "achievement",
            refId: achId,
          });
        }
      }
    }

    const levelInfo = computeLevelFromXp(nextXpTotal);
    await tx
      .update(userProfiles)
      .set({
        xpTotal: nextXpTotal,
        level: levelInfo.level,
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastActiveDate: streak.lastActiveDate,
        updatedAt: now,
      })
      .where(eq(userProfiles.userId, input.userId));
  });

  return { xpAwarded, newlyUnlocked };
}

export async function recordAuthenticatedLessonCompletion(userId: string, lessonId: string) {
  const db = await getDb();
  await ensureProfileAndDailyQuests(db, userId);

  const now = new Date();
  let xpAwarded = 0;

  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(userLessonProgress)
      .where(and(eq(userLessonProgress.userId, userId), eq(userLessonProgress.lessonId, lessonId)))
      .limit(1);

    const alreadyCompleted = existing?.status === "completed";

    await tx
      .insert(userLessonProgress)
      .values({
        userId,
        lessonId,
        status: "completed",
        completedAt: now,
        lastVisitedAt: now,
      })
      .onConflictDoUpdate({
        target: [userLessonProgress.userId, userLessonProgress.lessonId],
        set: {
          status: "completed",
          completedAt: existing?.completedAt ?? now,
          lastVisitedAt: now,
        },
      });

    if (!alreadyCompleted) {
      xpAwarded = 15;
      const [profile] = await tx
        .select()
        .from(userProfiles)
        .where(eq(userProfiles.userId, userId))
        .limit(1);

      const nextXp = (profile?.xpTotal ?? 0) + xpAwarded;
      const streak = computeNextStreak(
        profile?.lastActiveDate ?? null,
        profile?.currentStreak ?? 0,
        profile?.longestStreak ?? 0,
        getUtcDateKey(now),
      );

      await tx.insert(xpLedger).values({
        id: crypto.randomUUID(),
        userId,
        delta: xpAwarded,
        reason: "lesson_complete",
        refId: lessonId,
      });

      await tx
        .update(userProfiles)
        .set({
          xpTotal: nextXp,
          level: computeLevelFromXp(nextXp).level,
          currentStreak: streak.currentStreak,
          longestStreak: streak.longestStreak,
          lastActiveDate: streak.lastActiveDate,
          updatedAt: now,
        })
        .where(eq(userProfiles.userId, userId));

      // Advance daily lesson quest
      const activeQuests = await tx
        .select()
        .from(userQuests)
        .where(and(eq(userQuests.userId, userId), gt(userQuests.expiresAt, now)));

      for (const q of activeQuests) {
        const rule = q.ruleJson as { event?: string };
        if (rule.event === "lesson_complete" && q.progress < q.target) {
          await tx
            .update(userQuests)
            .set({ progress: Math.min(q.target, q.progress + 1) })
            .where(eq(userQuests.id, q.id));
        }
      }

      // Check Codex Scholar achievement (5 lessons completed)
      const [{ count }] = await tx
        .select({ count: sql<number>`count(*)` })
        .from(userLessonProgress)
        .where(and(eq(userLessonProgress.userId, userId), eq(userLessonProgress.status, "completed")));

      if (count >= 5) {
        await tx
          .insert(userAchievements)
          .values({ userId, achievementId: "scholar" })
          .onConflictDoNothing();
      }
    }
  });

  return { xpAwarded };
}
