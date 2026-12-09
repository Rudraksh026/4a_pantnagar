export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { isValidObjectId } from "mongoose";

const PUBLIC_FIELDS = {
  name: 1,
  batch: 1,
  branch: 1,
  course: 1,
  membershipType: 1,
  lifeMemberId: 1,
  lifeMemberSince: 1,
  "profile.company": 1,
  "profile.designation": 1,
  "profile.city": 1,
  "profile.country": 1,
  "profile.linkedin": 1,
  "profile.photoKey": 1,
  "profile.showContact": 1,
  email: 1,
  phone: 1,
};

export async function GET(request, { params }) {
  const { session, response } = await requireSession("alumni");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;

    if (!isValidObjectId(id)) {
      return fail("Invalid member ID", 400);
    }

    const currentUser = await User.findById(session.id).select("-passwordHash").lean();
    if (!currentUser || currentUser.status !== "approved") {
      return fail("Only approved alumni can access the members directory", 403);
    }

    // Allow users to view their own profile
    if (id === session.id) {
      const user = await User.findById(id).select(PUBLIC_FIELDS).lean();
      if (!user) {
        return fail("Member not found", 404);
      }
      return ok({ member: user });
    }

    const user = await User.findOne({
      _id: id,
      role: "alumni",
      status: "approved",
      "profile.showInDirectory": true,
    }).select(PUBLIC_FIELDS).lean();

    if (!user) {
      return fail("Member not found", 404);
    }

    // Filter out email and phone unless showContact is true
    const result = { ...user };
    if (!user.profile?.showContact) {
      delete result.email;
      delete result.phone;
    }

    return ok({ member: result });
  } catch (error) {
    console.error("[alumni/members/[id] GET] Error:", error);
    return fail("Failed to fetch member", 500);
  }
}