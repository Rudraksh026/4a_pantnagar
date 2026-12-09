export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { hashPassword, comparePassword } from "@/lib/auth.js";
import { checkRateLimit, clearRateLimit } from "@/lib/rateLimit.js";
import { z } from "zod";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(128),
  confirmPassword: z.string().min(1, "Please confirm your new password"),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export async function POST(request) {
  const { session, response } = await requireSession("alumni");
  if (response) return response;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rateLimitResult = await checkRateLimit(`changepwd:${session.id}:${ip}`, { limit: 5, windowMs: 15 * 60 * 1000 });
  if (!rateLimitResult.allowed) {
    const headers = {
      "Retry-After": String(rateLimitResult.retryAfter),
      "X-RateLimit-Limit": "5",
      "X-RateLimit-Remaining": "0",
      "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
    };
    return fail("Too many password change attempts. Please try again later.", 429, headers);
  }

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

    await clearRateLimit(`changepwd:${session.id}:${ip}`);

    return ok({ message: "Password changed successfully" }, 200, {
      "X-RateLimit-Remaining": String(rateLimitResult.remaining),
      "X-RateLimit-Limit": "5",
      "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[alumni/change-password POST] Error:", error);
    return fail("Failed to change password", 500);
  }
}