export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { sendMail } from "@/lib/mailer";
import { lifeRequestApprovedTemplate } from "@/lib/emailTemplates";
import { logActivity } from "@/lib/activity";

const approveSchema = z.object({
  lifeMemberId: z.string().min(1).max(50).trim(),
});

export async function POST(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = approveSchema.parse(body);

    const user = await User.findById(id).select("-passwordHash");
    if (!user || user.role === "admin") {
      return fail("Alumni not found", 404);
    }

    // Check if lifeMemberId is already in use by another user
    const existing = await User.findOne({
      lifeMemberId: validated.lifeMemberId,
      _id: { $ne: id },
    });
    if (existing) {
      return fail("This Life Member ID is already in use", 409);
    }

    // Check if user has a pending request
    const currentStatus = user.lifeRequest?.status || "none";
    if (currentStatus !== "requested") {
      return fail("No pending life membership request to approve", 400);
    }

    // Update user to life member
    user.membershipType = "life";
    user.lifeMemberId = validated.lifeMemberId;
    user.lifeMemberSince = new Date();
    user.lifeRequest = {
      status: "approved",
      requestedAt: user.lifeRequest.requestedAt,
      reference: user.lifeRequest.reference,
      note: user.lifeRequest.note,
      decidedAt: new Date(),
      rejectionReason: null,
    };

    await user.save();

    // Send life member granted email (non-blocking)
    let emailSent = false;
    try {
      const emailResult = await sendMail({
        to: user.email,
        subject: "Congratulations! Your Life Membership Has Been Approved",
        html: lifeRequestApprovedTemplate({ name: user.name, lifeMemberId: validated.lifeMemberId }),
      });
      emailSent = emailResult.emailSent;
    } catch (emailError) {
      console.error("[admin/life-request/approve] Email error:", emailError);
    }

    // Log activity
    await logActivity({
      action: "life_membership_approve",
      entityType: "user",
      entityId: user._id.toString(),
      summary: `Approved life membership for ${user.name} (ID: ${validated.lifeMemberId})`,
      meta: { lifeMemberId: validated.lifeMemberId, emailSent },
    });

    const updatedUser = await User.findById(id).select("-passwordHash").lean();
    return ok({ user: updatedUser, emailSent });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    if (error.code === 11000) {
      return fail("This Life Member ID is already in use", 409);
    }
    console.error("[admin/alumni/[id]/life-request/approve POST] Error:", error);
    return fail("Failed to approve life membership request", 500);
  }
}