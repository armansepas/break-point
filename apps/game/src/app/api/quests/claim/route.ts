import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import {
  computeLevelFromXp,
  userProfiles,
  userQuests,
  xpLedger,
} from "@break-point/db";
import { getDb } from "@/lib/db";
import { getOptionalSessionUser, isDatabaseConfigured } from "@/lib/session";

const ClaimSchema = z.object({
  questId: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = ClaimSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const user = await getOptionalSessionUser(request.headers);
  if (!user || !isDatabaseConfigured()) {
    return NextResponse.json({ error: "Sign in to claim persistent quest rewards" }, { status: 401 });
  }

  const db = await getDb();
  const now = new Date();

  try {
    const result = await db.transaction(async (tx) => {
      const [quest] = await tx
        .select()
        .from(userQuests)
        .where(and(eq(userQuests.id, parsed.data.questId), eq(userQuests.userId, user.id)))
        .limit(1);

      if (!quest) return { error: "Quest not found", status: 404 as const };
      if (quest.claimedAt) return { error: "Quest already claimed", status: 409 as const };
      if (quest.progress < quest.target) return { error: "Quest not completed yet", status: 400 as const };

      await tx
        .update(userQuests)
        .set({ claimedAt: now })
        .where(eq(userQuests.id, quest.id));

      await tx.insert(xpLedger).values({
        id: crypto.randomUUID(),
        userId: user.id,
        delta: quest.rewardXp,
        reason: "quest_claim",
        refId: quest.id,
      });

      const [profile] = await tx
        .select()
        .from(userProfiles)
        .where(eq(userProfiles.userId, user.id))
        .limit(1);

      const nextXp = (profile?.xpTotal ?? 0) + quest.rewardXp;
      await tx
        .update(userProfiles)
        .set({
          xpTotal: nextXp,
          level: computeLevelFromXp(nextXp).level,
          updatedAt: now,
        })
        .where(eq(userProfiles.userId, user.id));

      return { status: 200 as const, xpAwarded: quest.rewardXp, xpTotal: nextXp };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ claimed: true, xpAwarded: result.xpAwarded, xpTotal: result.xpTotal });
  } catch (err) {
    console.error("Quest claim failed:", err);
    return NextResponse.json({ error: "Failed to claim quest" }, { status: 500 });
  }
}
