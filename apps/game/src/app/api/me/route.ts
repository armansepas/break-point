import { NextResponse } from "next/server";
import { getOptionalSessionUser, isDatabaseConfigured } from "@/lib/session";
import {
  getAuthenticatedDashboardState,
  getGuestDashboardState,
} from "@/lib/progress-service";

export async function GET(request: Request) {
  const dbReady = isDatabaseConfigured();
  const user = await getOptionalSessionUser(request.headers);

  if (!user) {
    return NextResponse.json(getGuestDashboardState(dbReady));
  }

  try {
    const state = await getAuthenticatedDashboardState(user);
    return NextResponse.json(state);
  } catch (err) {
    console.error("Failed loading dashboard state:", err);
    return NextResponse.json(getGuestDashboardState(false));
  }
}
