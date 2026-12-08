export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { deleteObject } from "@/lib/r2";
import { z } from "zod";

const photoKeySchema = z.object({
  key: z.string().min(1).startsWith("profiles/", "Invalid photo key"),
});

export async function PUT(request) {
  const { session, response } = await requireSession("alumni");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = photoKeySchema.parse(body);

    const user = await User.findById(session.id);
    if (!user) {
      return fail("User not found", 404);
    }

    // Delete old photo if exists
    if (user.profile?.photoKey) {
      try {
        await deleteObject(user.profile.photoKey);
      } catch (r2Error) {
        console.error("[alumni/profile/photo PUT] R2 delete error:", r2Error);
        // Continue even if old photo deletion fails
      }
    }

    user.profile = user.profile || {};
    user.profile.photoKey = validated.key;
    await user.save();

    const updatedUser = await User.findById(session.id).select("-passwordHash").lean();
    return ok({ user: updatedUser });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[alumni/profile/photo PUT] Error:", error);
    return fail("Failed to update photo", 500);
  }
}

export async function DELETE() {
  const { session, response } = await requireSession("alumni");
  if (response) return response;

  try {
    await connectDB();

    const user = await User.findById(session.id);
    if (!user) {
      return fail("User not found", 404);
    }

    // Delete photo from R2 if exists
    if (user.profile?.photoKey) {
      try {
        await deleteObject(user.profile.photoKey);
      } catch (r2Error) {
        console.error("[alumni/profile/photo DELETE] R2 delete error:", r2Error);
      }
    }

    user.profile = user.profile || {};
    user.profile.photoKey = undefined;
    await user.save();

    const updatedUser = await User.findById(session.id).select("-passwordHash").lean();
    return ok({ user: updatedUser });
  } catch (error) {
    console.error("[alumni/profile/photo DELETE] Error:", error);
    return fail("Failed to delete photo", 500);
  }
}