import { eq } from "drizzle-orm";
import { adventureMarks } from "@break-point/db";
import { createAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { marks } from "@/wild/campaigns";

// Learning checkpoints are self-reported, like reading a lesson. They never issue XP.
async function user(request: Request) {
  const auth = await createAuth();
  return (await auth.api.getSession({ headers: request.headers }))?.user.id;
}
export async function GET(request: Request) {
  const id = await user(request);
  if (!id) return Response.json({ owner: null, marks: [] });
  const rows = await (
    await getDb()
  )
    .select({ mark: adventureMarks.mark })
    .from(adventureMarks)
    .where(eq(adventureMarks.userId, id));
  return Response.json({ owner: id, marks: rows.map((r) => r.mark) });
}
export async function POST(request: Request) {
  if (request.headers.get("content-type") !== "application/json")
    return new Response(null, { status: 415 });
  const id = await user(request);
  if (!id) return new Response(null, { status: 401 });
  const body = await request.json().catch(() => null);
  if (
    body?.owner !== id ||
    !Array.isArray(body.marks) ||
    !body.marks.length ||
    body.marks.length > marks.length ||
    !body.marks.every(
      (k: unknown) => typeof k === "string" && marks.includes(k),
    )
  )
    return new Response(null, { status: 400 });
  await (
    await getDb()
  )
    .insert(adventureMarks)
    .values(
      body.marks.map((mark: string) => ({
        userId: id,
        mark,
        earnedAt: new Date(),
      })),
    )
    .onConflictDoNothing();
  return Response.json({ saved: true });
}
