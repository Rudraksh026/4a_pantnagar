export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db.js";
import { hashPassword } from "@/lib/auth.js";
import { ok, fail } from "@/lib/api.js";
import { User } from "@/models/User.js";
import { z } from "zod";
import { checkRateLimit, clearRateLimit } from "@/lib/rateLimit.js";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100).trim(),
  email: z.string().email("Invalid email address").max(255).toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  phone: z.string().max(20).optional(),
  batch: z.coerce.number().int().min(1960).max(2030).optional(),
  branch: z.string().max(100).optional(),
});

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rateLimitResult = await checkRateLimit(`register:${ip}`, { limit: 5, windowMs: 60 * 60 * 1000 });
  if (!rateLimitResult.allowed) {
    const headers = {
      "Retry-After": String(rateLimitResult.retryAfter),
      "X-RateLimit-Limit": "5",
      "X-RateLimit-Remaining": "0",
      "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
    };
    return fail("Too many registration attempts. Please try again later.", 429, headers);
  }

  try {
    await connectDB();

    const body = await request.json();
    const data = registerSchema.parse(body);

    const email = data.email;
    const existing = await User.findOne({ email });

    if (existing) {
      return fail("An account with this email already exists", 409);
    }

    const passwordHash = await hashPassword(data.password);

    await User.create({
      name: data.name,
      email,
      passwordHash,
      phone: data.phone?.trim(),
      batch: data.batch,
      branch: data.branch?.trim(),
      role: "alumni",
      status: "pending",
    });

    await clearRateLimit(`register:${ip}`);

    return ok({
      message: "Registration received. You can log in once the admin approves your account.",
    }, 201, {
      "X-RateLimit-Remaining": String(rateLimitResult.remaining),
      "X-RateLimit-Limit": "5",
      "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[auth/register] Error:", error);
    return fail("Registration failed", 500);
  }
}