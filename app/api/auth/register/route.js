export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db.js";
import { hashPassword } from "@/lib/auth.js";
import { ok, fail } from "@/lib/api.js";
import { User } from "@/models/User.js";
import { z } from "zod";
import { rateLimit } from "@/lib/rateLimit.js";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
  batch: z.coerce.number().int().min(1960).max(2030).optional(),
  branch: z.string().optional(),
});

export async function POST(request) {
  const rl = rateLimit(request, { limit: 10, windowMs: 60 * 1000 });
  if (!rl.allowed) return rl.response;

  try {
    await connectDB();

    const body = await request.json();
    const data = registerSchema.parse(body);

    const email = data.email.toLowerCase();
    const existing = await User.findOne({ email });

    if (existing) {
      return fail("An account with this email already exists", 409);
    }

    const passwordHash = await hashPassword(data.password);

    await User.create({
      name: data.name.trim(),
      email,
      passwordHash,
      phone: data.phone?.trim(),
      batch: data.batch,
      branch: data.branch?.trim(),
      role: "alumni",
      status: "pending",
    });

    return ok({
      message: "Registration received. You can log in once the admin approves your account.",
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[auth/register] Error:", error);
    return fail("Registration failed", 500);
  }
}