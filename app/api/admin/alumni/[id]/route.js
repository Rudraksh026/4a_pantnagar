export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { deleteObject } from "@/lib/r2";
import { z } from "zod";
import { logActivity } from "@/lib/activity";

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  phone: z.string().max(20).optional(),
  batch: z.number().int().min(1900).max(2100).optional().nullable(),
  course: z.string().max(100).optional().nullable(),
  branch: z.string().max(100).optional().nullable(),
  profile: z.object({
    company: z.string().max(100).optional().nullable(),
    designation: z.string().max(100).optional().nullable(),
    city: z.string().max(100).optional().nullable(),
    country: z.string().max(100).optional().nullable(),
    linkedin: z.string().url().optional().nullable(),
    bio: z.string().max(1000).optional().nullable(),
  }).optional(),
});

export async function GET(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;

    const user = await User.findById(id).select("-passwordHash").lean();
    if (!user || user.role === "admin") {
      return fail("Alumni not found", 404);
    }

    return ok({ user });
  } catch (error) {
    console.error("[admin/alumni/[id] GET] Error:", error);
    return fail("Failed to fetch alumni", 500);
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateSchema.parse(body);

    const user = await User.findById(id).select("-passwordHash");
    if (!user || user.role === "admin") {
      return fail("Alumni not found", 404);
    }

    // Update allowed fields
    if (validated.name !== undefined) user.name = validated.name;
    if (validated.phone !== undefined) user.phone = validated.phone;
    if (validated.batch !== undefined) user.batch = validated.batch;
    if (validated.course !== undefined) user.course = validated.course;
    if (validated.branch !== undefined) user.branch = validated.branch;
    if (validated.profile !== undefined) {
      user.profile = { ...user.profile.toObject(), ...validated.profile };
    }

    await user.save();

    // Log activity
    await logActivity({
      action: "alumni_update",
      entityType: "user",
      entityId: user._id.toString(),
      summary: `Updated alumni profile: ${user.name}`,
      meta: { updatedFields: Object.keys(validated) },
    });

    const updatedUser = await User.findById(id).select("-passwordHash").lean();
    return ok({ user: updatedUser });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/alumni/[id] PATCH] Error:", error);
    return fail("Failed to update alumni", 500);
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

    const user = await User.findById(id);
    if (!user || user.role === "admin") {
      return fail("Alumni not found", 404);
    }

    // Delete profile photo from R2 if exists
    if (user.profile?.photoKey) {
      try {
        await deleteObject(user.profile.photoKey);
      } catch (r2Error) {
        console.error("[admin/alumni delete] R2 delete error:", r2Error);
        // Continue with user deletion even if R2 delete fails
      }
    }

    const deletedName = user.name;
    await User.findByIdAndDelete(id);

    // Log activity
    await logActivity({
      action: "alumni_delete",
      entityType: "user",
      entityId: id,
      summary: `Deleted alumni: ${deletedName}`,
      meta: { email: user.email },
    });

    return ok({ message: "Alumni deleted successfully" });
  } catch (error) {
    console.error("[admin/alumni/[id] DELETE] Error:", error);
    return fail("Failed to delete alumni", 500);
  }
}