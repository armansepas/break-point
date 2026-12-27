import { NextResponse } from "next/server";
import { readSessionUser, isDatabaseConfigured } from "@/lib/session";
import {
  getAuthenticatedDashboardState,
  getGuestDashboardState,
} from "@/lib/progress-service";

export async function GET(request: Request) {
  const dbReady = isDatabaseConfigured();
  const user = await readSessionUser(request.headers).catch(()=>undefined);
  if(user===undefined)return new Response(null,{status:503});

  if (!user) {
    return NextResponse.json(getGuestDashboardState(dbReady));
  }

  try {
    const state = await getAuthenticatedDashboardState(user);
    return NextResponse.json(state);
  } catch (err) {
    console.error("Failed loading dashboard state:", err);
    return new Response(null,{status:503});
  }
}
