export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";

const updateSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  rejectionReason: z.string().optional(),
  membershipType: z.enum(["general", "life"]).optional(),
  lifeMemberId: z.string().optional(),
  role: z.enum(["admin", "alumni"]).optional(),
});

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateSchema.parse(body);

    const user = await User.findById(id).select("-passwordHash");
    if (!user) {
      return fail("User not found", 404);
    }

    // Prevent admin from demoting themselves
    if (validated.role === "alumni" && user._id.toString() === session.sub) {
      return fail("Cannot change your own role", 400);
    }

    // Handle status change
    if (validated.status && validated.status !== user.status) {
      user.status = validated.status;
      if (validated.status === "approved") {
        user.approvedAt = new Date();
        user.approvedBy = session.sub;
      } else if (validated.status === "rejected") {
        user.rejectionReason = validated.rejectionReason || "";
      }
    }

    // Handle rejection reason
    if (validated.rejectionReason !== undefined) {
      user.rejectionReason = validated.rejectionReason;
    }

    // Handle membership type
    if (validated.membershipType !== undefined) {
      user.membershipType = validated.membershipType;
      if (validated.membershipType === "life") {
        user.lifeMemberSince = new Date();
      }
    }

    // Handle life member ID
    if (validated.lifeMemberId !== undefined) {
      user.lifeMemberId = validated.lifeMemberId;
    }

    // Handle role change
    if (validated.role !== undefined) {
      user.role = validated.role;
    }

    await user.save();

    const updatedUser = await User.findById(id).select("-passwordHash").lean();
    return ok({ user: updatedUser });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/users PATCH] Error:", error);
    return fail("Failed to update user", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;

    // Prevent admin from deleting themselves
    if (id === session.sub) {
      return fail("Cannot delete your own account", 400);
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return fail("User not found", 404);
    }

    return ok({ message: "User deleted successfully" });
  } catch (error) {
    console.error("[admin/users DELETE] Error:", error);
    return fail("Failed to delete user", 500);
  }
}