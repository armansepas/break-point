import { toNextJsHandler } from "better-auth/next-js";
import { createAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const handler = toNextJsHandler(await createAuth());
  return handler.GET(request);
}

export async function POST(request: Request) {
  const handler = toNextJsHandler(await createAuth());
  return handler.POST(request);
}
