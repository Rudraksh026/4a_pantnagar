export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { sendMail } from "@/lib/mailer";
import { rejectedTemplate } from "@/lib/emailTemplates";
import { z } from "zod";
import { logActivity } from "@/lib/activity";

const rejectSchema = z.object({
  reason: z.string().optional(),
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

    if (user.status === "rejected") {
      return fail("Alumni is already rejected", 400);
    }

    user.status = "rejected";
    user.rejectionReason = validated.reason || "";
    user.approvedAt = undefined;
    user.approvedBy = undefined;

    await user.save();

    // Send rejection email (non-blocking)
    let emailSent = false;
    try {
      const emailResult = await sendMail({
        to: user.email,
        subject: "Update on Your 4A Pantnagar Alumni Registration",
        html: rejectedTemplate({ name: user.name, reason: validated.reason }),
      });
      emailSent = emailResult.emailSent;
    } catch (emailError) {
      console.error("[admin/alumni reject] Email error:", emailError);
    }

    // Log activity
    await logActivity({
      action: "alumni_reject",
      entityType: "user",
      entityId: user._id.toString(),
      summary: `Rejected alumni registration for ${user.name}`,
      meta: { reason: validated.reason, emailSent },
    });

    const updatedUser = await User.findById(id).select("-passwordHash").lean();
    return ok({ user: updatedUser, emailSent });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/alumni/[id]/reject POST] Error:", error);
    return fail("Failed to reject alumni", 500);
  }
}