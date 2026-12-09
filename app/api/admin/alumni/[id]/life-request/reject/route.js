export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { sendMail } from "@/lib/mailer";
import { lifeRequestRejectedTemplate } from "@/lib/emailTemplates";
import { logActivity } from "@/lib/activity";

const rejectSchema = z.object({
  reason: z.string().max(500).trim().optional(),
});

export async function POST(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = rejectSchema.parse(body);

    const user = await User.findById(id).select("-passwordHash");
    if (!user || user.role === "admin") {
      return fail("Alumni not found", 404);
    }

    // Check if user has a pending request
    const currentStatus = user.lifeRequest?.status || "none";
    if (currentStatus !== "requested") {
      return fail("No pending life membership request to reject", 400);
    }

    // Update life request status to rejected
    user.lifeRequest = {
      status: "rejected",
      requestedAt: user.lifeRequest.requestedAt,
      reference: user.lifeRequest.reference,
      note: user.lifeRequest.note,
      decidedAt: new Date(),
      rejectionReason: validated.reason || null,
    };

    await user.save();

    // Send rejection email (non-blocking)
    let emailSent = false;
    try {
      const emailResult = await sendMail({
        to: user.email,
        subject: "Update on Your Life Membership Request",
        html: lifeRequestRejectedTemplate({ name: user.name, reason: validated.reason }),
      });
      emailSent = emailResult.emailSent;
    } catch (emailError) {
      console.error("[admin/life-request/reject] Email error:", emailError);
    }

    // Log activity
    await logActivity({
      action: "life_membership_reject",
      entityType: "user",
      entityId: user._id.toString(),
      summary: `Rejected life membership request for ${user.name}`,
      meta: { reason: validated.reason, emailSent },
    });

    const updatedUser = await User.findById(id).select("-passwordHash").lean();
    return ok({ user: updatedUser, emailSent });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/alumni/[id]/life-request/reject POST] Error:", error);
    return fail("Failed to reject life membership request", 500);
  }
}