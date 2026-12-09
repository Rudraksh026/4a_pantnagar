export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";

export async function GET() {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const admins = await User.find({
      role: "admin",
    }).select("name email").sort({ name: 1 }).lean();

    return ok({ admins });
  } catch (error) {
    console.error("[admin/activity/admins GET] Error:", error);
    return fail("Failed to fetch admins", 500);
  }
}