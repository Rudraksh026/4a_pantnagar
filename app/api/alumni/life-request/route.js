export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { rateLimit } from "@/lib/rateLimit";
import { sendMail } from "@/lib/mailer";
import { lifeRequestSubmittedTemplate } from "@/lib/emailTemplates";
import { logActivity } from "@/lib/activity";

const lifeRequestSchema = z.object({
  reference: z.string().max(100).trim().optional(),
  note: z.string().max(300).trim().optional(),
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

    const lifeRequest = user.lifeRequest || { status: "none" };

    return ok({ lifeRequest });
  } catch (error) {
    console.error("[alumni/life-request GET] Error:", error);
    return fail("Failed to fetch life request", 500);
  }
}

export async function POST(request) {
  const { session, response } = await requireSession("alumni");
  if (response) return response;

  // Rate limit: 3 requests per hour per user
  const rlResult = rateLimit(request, { limit: 3, windowMs: 60 * 60 * 1000 });
  if (!rlResult.allowed) {
    return rlResult.response;
  }

  try {
    await connectDB();

    const body = await request.json();
    const validated = lifeRequestSchema.parse(body);

    const user = await User.findById(session.id).select("-passwordHash");
    if (!user) {
      return fail("User not found", 404);
    }

    // Only approved general members can request life membership
    if (user.status !== "approved") {
      return fail("Only approved members can apply for life membership", 403);
    }
    if (user.membershipType === "life") {
      return fail("You are already a life member", 400);
    }

    const currentStatus = user.lifeRequest?.status || "none";
    if (currentStatus === "requested" || currentStatus === "approved") {
      return fail("You already have a pending or approved life membership request", 400);
    }

    // Allow re-application if previously rejected
    if (currentStatus !== "none" && currentStatus !== "rejected") {
      return fail("Invalid request state", 400);
    }

    user.lifeRequest = {
      status: "requested",
      requestedAt: new Date(),
      reference: validated.reference || "",
      note: validated.note || "",
      decidedAt: null,
      rejectionReason: null,
    };

    await user.save();

    // Send confirmation email (non-blocking)
    try {
      await sendMail({
        to: user.email,
        subject: "Life Membership Request Received - 4A Pantnagar Alumni Association",
        html: lifeRequestSubmittedTemplate({ name: user.name }),
      });
    } catch (emailError) {
      console.error("[alumni/life-request POST] Email error:", emailError);
    }

    // Log activity
    await logActivity({
      action: "life_membership_request",
      entityType: "user",
      entityId: user._id.toString(),
      summary: `${user.name} requested life membership`,
      meta: { reference: validated.reference, note: validated.note },
    });

    const updatedUser = await User.findById(session.id).select("-passwordHash").lean();
    return ok({ lifeRequest: updatedUser.lifeRequest });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[alumni/life-request POST] Error:", error);
    return fail("Failed to submit life membership request", 500);
  }
}