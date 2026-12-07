export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { clearSessionCookie } from "@/lib/auth.js";
import { ok } from "@/lib/api.js";

export async function POST() {
  await clearSessionCookie();
  return ok({ message: "Logged out" });
}