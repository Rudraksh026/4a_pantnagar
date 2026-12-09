export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db.js";
import { comparePassword, signToken, setSessionCookie } from "@/lib/auth.js";
import { ok, fail } from "@/lib/api.js";
import { User } from "@/models/User.js";
import { z } from "zod";
import { checkLoginRateLimit, recordLoginFailure, clearLoginRateLimit } from "@/lib/rateLimit.js";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// Dummy hash for constant-time comparison when user doesn't exist
const DUMMY_HASH = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S";

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const data = loginSchema.parse(body);

    const email = data.email.toLowerCase();
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    // Check rate limit / lockout before any processing
    const rateLimitResult = await checkLoginRateLimit(email, ip);
    if (!rateLimitResult.allowed) {
      const headers = {
        "Retry-After": String(rateLimitResult.retryAfter),
        "X-RateLimit-Limit": "5",
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
      };
      if (rateLimitResult.locked) {
        return fail("Account temporarily locked due to too many failed attempts. Please try again later.", 429, headers);
      }
      return fail("Too many login attempts. Please try again later.", 429, headers);
    }

    const user = await User.findOne({ email }).select("+passwordHash");

    // Constant-time comparison: always run bcrypt even if user doesn't exist
    const hashToCompare = user?.passwordHash || DUMMY_HASH;
    const valid = await comparePassword(data.password, hashToCompare);

    if (!user || !valid) {
      // Record failed attempt for lockout tracking
      await recordLoginFailure(email, ip);
      return fail("Invalid credentials", 401);
    }

    // Check user status
    if (user.status !== "approved" && user.role !== "admin") {
      return fail("Your account is pending approval", 403);
    }

    // Clear rate limit on successful login
    await clearLoginRateLimit(email, ip);

    const token = await signToken({
      id: user._id.toString(),
      role: user.role,
    });

    await setSessionCookie(token);

    const redirectTo = user.role === "admin" ? "/admin" : "/dashboard";

    return ok({
      role: user.role,
      status: user.status,
      redirectTo,
    }, 200, {
      "X-RateLimit-Remaining": String(rateLimitResult.remaining),
      "X-RateLimit-Limit": "5",
      "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[auth/login] Error:", error);
    return fail("Login failed", 500);
  }
}