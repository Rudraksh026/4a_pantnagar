export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { sendMail } from "@/lib/mailer";
import { approvedTemplate } from "@/lib/emailTemplates";
import { logActivity } from "@/lib/activity";

export async function POST(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;

    const user = await User.findById(id).select("-passwordHash");
    if (!user || user.role === "admin") {
      return fail("Alumni not found", 404);
    }

    if (user.status === "approved") {
      return fail("Alumni is already approved", 400);
    }

    user.status = "approved";
    user.approvedAt = new Date();
    user.approvedBy = session.sub;
    user.rejectionReason = undefined;

    await user.save();

    // Send approval email (non-blocking)
    let emailSent = false;
    try {
      const emailResult = await sendMail({
        to: user.email,
        subject: "Your 4A Pantnagar Alumni Registration Has Been Approved",
        html: approvedTemplate({ name: user.name, isLifeMember: user.membershipType === "life" }),
      });
      emailSent = emailResult.emailSent;
    } catch (emailError) {
      console.error("[admin/alumni approve] Email error:", emailError);
    }

    // Log activity
    await logActivity({
      action: "alumni_approve",
      entityType: "user",
      entityId: user._id.toString(),
      summary: `Approved alumni registration for ${user.name}`,
      meta: { emailSent },
    });

    const updatedUser = await User.findById(id).select("-passwordHash").lean();
    return ok({ user: updatedUser, emailSent });
  } catch (error) {
    console.error("[admin/alumni/[id]/approve POST] Error:", error);
    return fail("Failed to approve alumni", 500);
  }
}