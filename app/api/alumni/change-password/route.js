export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { hashPassword, comparePassword } from "@/lib/auth.js";
import { rateLimit } from "@/lib/rateLimit.js";
import { z } from "zod";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your new password"),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export async function POST(request) {
  // Rate limit: 5 attempts per 15 minutes
  const rateLimitResult = rateLimit(request, { limit: 5, windowMs: 15 * 60 * 1000 });
  if (!rateLimitResult.allowed) {
    return rateLimitResult.response;
  }

  const { session, response } = await requireSession("alumni");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = changePasswordSchema.parse(body);

    const user = await User.findById(session.id);
    if (!user) {
      return fail("User not found", 404);
    }

    // Verify current password
    const isValid = await comparePassword(validated.currentPassword, user.passwordHash);
    if (!isValid) {
      return fail("Current password is incorrect", 400);
    }

    // Hash and save new password
    user.passwordHash = await hashPassword(validated.newPassword);
    await user.save();

    return ok({ message: "Password changed successfully" });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[alumni/change-password POST] Error:", error);
    return fail("Failed to change password", 500);
  }
}