export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";

const profileUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  phone: z.string().max(20).optional().nullable(),
  batch: z.number().int().min(1900).max(2100).optional().nullable(),
  course: z.string().max(100).optional().nullable(),
  branch: z.string().max(100).optional().nullable(),
  profile: z.object({
    company: z.string().max(100).optional().nullable(),
    designation: z.string().max(100).optional().nullable(),
    city: z.string().max(100).optional().nullable(),
    country: z.string().max(100).optional().nullable(),
    linkedin: z.string().url().optional().nullable(),
    bio: z.string().max(500).optional().nullable(),
    showInDirectory: z.boolean().optional(),
    showContact: z.boolean().optional(),
  }).optional(),
});

export async function GET() {
  const { session, response } = await requireSession("alumni");
  if (response) return response;

  try {
    await connectDB();

    const user = await User.findById(session.id).select("-passwordHash").lean();
    if (!user) {
      return fail("User not found", 404);
    }

    return ok({ user });
  } catch (error) {
    console.error("[alumni/profile GET] Error:", error);
    return fail("Failed to fetch profile", 500);
  }
}

export async function PATCH(request) {
  const { session, response } = await requireSession("alumni");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = profileUpdateSchema.parse(body);

    const user = await User.findById(session.id).select("-passwordHash");
    if (!user) {
      return fail("User not found", 404);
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

    const updatedUser = await User.findById(session.id).select("-passwordHash").lean();
    return ok({ user: updatedUser });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[alumni/profile PATCH] Error:", error);
    return fail("Failed to update profile", 500);
  }
}