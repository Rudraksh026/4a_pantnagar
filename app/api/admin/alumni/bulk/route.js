export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { sendMail } from "@/lib/mailer";
import { approvedTemplate, rejectedTemplate } from "@/lib/emailTemplates";
import { z } from "zod";
import { logActivity } from "@/lib/activity";

const bulkSchema = z.object({
  ids: z.array(z.string()).min(1).max(100),
  action: z.enum(["approve", "reject"]),
  reason: z.string().optional(),
});

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = bulkSchema.parse(body);

    const { ids, action, reason } = validated;

    // Fetch all users first to validate
    const users = await User.find({ _id: { $in: ids }, role: "alumni" }).select("-passwordHash");
    const userMap = new Map(users.map(u => [u._id.toString(), u]));

    const results = [];

    for (const id of ids) {
      const user = userMap.get(id);
      if (!user) {
        results.push({ id, success: false, error: "Alumni not found" });
        continue;
      }

      try {
        let emailSent = false;

        if (action === "approve") {
          if (user.status !== "approved") {
            user.status = "approved";
            user.approvedAt = new Date();
            user.approvedBy = session.sub;
            user.rejectionReason = undefined;
            await user.save();

            // Send approval email (non-blocking)
            try {
              const emailResult = await sendMail({
                to: user.email,
                subject: "Your 4A Pantnagar Alumni Registration Has Been Approved",
                html: approvedTemplate({ name: user.name, isLifeMember: user.membershipType === "life" }),
              });
              emailSent = emailResult.emailSent;
            } catch (emailError) {
              console.error("[admin/alumni bulk approve] Email error:", emailError);
            }

            // Log activity
            await logActivity({
              action: "alumni_bulk_approve",
              entityType: "user",
              entityId: user._id.toString(),
              summary: `Bulk approved alumni registration for ${user.name}`,
              meta: { emailSent },
            });
          }
        } else if (action === "reject") {
          if (user.status !== "rejected") {
            user.status = "rejected";
            user.rejectionReason = reason || "";
            user.approvedAt = undefined;
            user.approvedBy = undefined;
            await user.save();

            // Send rejection email (non-blocking)
            try {
              const emailResult = await sendMail({
                to: user.email,
                subject: "Update on Your 4A Pantnagar Alumni Registration",
                html: rejectedTemplate({ name: user.name, reason }),
              });
              emailSent = emailResult.emailSent;
            } catch (emailError) {
              console.error("[admin/alumni bulk reject] Email error:", emailError);
            }

            // Log activity
            await logActivity({
              action: "alumni_bulk_reject",
              entityType: "user",
              entityId: user._id.toString(),
              summary: `Bulk rejected alumni registration for ${user.name}`,
              meta: { reason, emailSent },
            });
          }
        }

        results.push({ id, success: true, emailSent, status: user.status });
      } catch (error) {
        console.error(`[admin/alumni bulk] Error for ${id}:`, error);
        results.push({ id, success: false, error: "Failed to update" });
      }
    }

    return ok({ results });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/alumni/bulk POST] Error:", error);
    return fail("Failed to process bulk action", 500);
  }
}