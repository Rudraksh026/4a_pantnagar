export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db.js";
import { comparePassword, signToken, setSessionCookie } from "@/lib/auth.js";
import { ok, fail } from "@/lib/api.js";
import { User } from "@/models/User.js";
import { z } from "zod";
import { rateLimit } from "@/lib/rateLimit.js";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request) {
  const rl = rateLimit(request, { limit: 10, windowMs: 60 * 1000 });
  if (!rl.allowed) return rl.response;

  try {
    await connectDB();

    const body = await request.json();
    const data = loginSchema.parse(body);

    const email = data.email.toLowerCase();
    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user) {
      return fail("Invalid credentials", 401);
    }

    const valid = await comparePassword(data.password, user.passwordHash);
    if (!valid) {
      return fail("Invalid credentials", 401);
    }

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
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[auth/login] Error:", error);
    return fail("Login failed", 500);
  }
}