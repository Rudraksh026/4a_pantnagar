export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { getSession } from "@/lib/auth.js";
import { connectDB } from "@/lib/db.js";
import { ok, fail } from "@/lib/api.js";
import { User } from "@/models/User.js";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return ok({ user: null });
    }

    await connectDB();

    const user = await User.findById(session.id).lean();
    if (!user) {
      return ok({ user: null });
    }

    return ok({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        membershipType: user.membershipType,
      },
    });
  } catch (error) {
    console.error("[auth/me] Error:", error);
    return fail("Failed to get session", 500);
  }
}