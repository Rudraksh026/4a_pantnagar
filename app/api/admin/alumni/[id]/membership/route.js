export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { sendMail } from "@/lib/mailer";
import { lifeMemberGrantedTemplate } from "@/lib/emailTemplates";
import { z } from "zod";
import { logActivity } from "@/lib/activity";

const membershipSchema = z.object({
  membershipType: z.enum(["general", "life"]),
  lifeMemberId: z.string().optional(),
});

export async function POST(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = membershipSchema.parse(body);

    const user = await User.findById(id).select("-passwordHash");
    if (!user || user.role === "admin") {
      return fail("Alumni not found", 404);
    }

    const wasLife = user.membershipType === "life";
    const becomingLife = validated.membershipType === "life";

    if (becomingLife) {
      if (!validated.lifeMemberId || !validated.lifeMemberId.trim()) {
        return fail("Life Member ID is required for life membership", 400);
      }

      // Check if lifeMemberId is already in use by another user
      const existing = await User.findOne({
        lifeMemberId: validated.lifeMemberId.trim(),
        _id: { $ne: id },
      });
      if (existing) {
        return fail("This Life Member ID is already in use", 409);
      }

      user.membershipType = "life";
      user.lifeMemberId = validated.lifeMemberId.trim();
      user.lifeMemberSince = new Date();

      // Also set lifeRequest status to approved if there was a pending request
      if (user.lifeRequest?.status === "requested") {
        user.lifeRequest = {
          ...user.lifeRequest.toObject(),
          status: "approved",
          decidedAt: new Date(),
        };
      }
    } else {
      user.membershipType = "general";
      user.lifeMemberId = undefined;
      user.lifeMemberSince = undefined;
    }

    await user.save();

    // Send life member granted email if newly becoming life member (non-blocking)
    let emailSent = false;
    if (becomingLife && !wasLife) {
      try {
        const emailResult = await sendMail({
          to: user.email,
          subject: "Congratulations! You've Been Granted Life Member Status",
          html: lifeMemberGrantedTemplate({ name: user.name }),
        });
        emailSent = emailResult.emailSent;
      } catch (emailError) {
        console.error("[admin/alumni membership] Email error:", emailError);
      }
    }

    // Log activity
    await logActivity({
      action: "membership_change",
      entityType: "user",
      entityId: user._id.toString(),
      summary: `Changed membership to ${validated.membershipType} for ${user.name}`,
      meta: { membershipType: validated.membershipType, lifeMemberId: validated.lifeMemberId, emailSent },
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
    console.error("[admin/alumni/[id]/membership POST] Error:", error);
    return fail("Failed to update membership", 500);
  }
}