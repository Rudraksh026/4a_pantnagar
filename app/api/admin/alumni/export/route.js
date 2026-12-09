export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { logActivity } from "@/lib/activity";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rateLimit.js";

const querySchema = z.object({
  q: z.string().optional(),
  batch: z.string().optional(),
  branch: z.string().optional(),
  lifeOnly: z.enum(["true", "false"]).optional(),
  status: z.enum(["all", "approved", "pending", "rejected"]).optional(),
  membershipType: z.enum(["all", "general", "life"]).optional(),
});

function sanitizeForCsv(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  // Prevent formula injection: prefix = + - @ with '
  if (/^[=+\-@]/.test(str.trim())) {
    return "'" + str;
  }
  // Escape double quotes and wrap in quotes if contains comma, newline, or double quote
  if (/[",\n]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function generateCsv(users) {
  const headers = [
    "Name",
    "Email",
    "Phone",
    "Batch",
    "Course",
    "Branch",
    "Membership Type",
    "Life Member ID",
    "Life Member Since",
    "Status",
    "Company",
    "Designation",
    "City",
    "Country",
    "LinkedIn",
    "Show In Directory",
    "Show Contact",
    "Created At",
    "Approved At",
  ];

  const rows = users.map(user => [
    user.name,
    user.email,
    user.phone || "",
    user.batch || "",
    user.course || "",
    user.branch || "",
    user.membershipType,
    user.lifeMemberId || "",
    user.lifeMemberSince ? new Date(user.lifeMemberSince).toISOString().slice(0, 10) : "",
    user.status,
    user.profile?.company || "",
    user.profile?.designation || "",
    user.profile?.city || "",
    user.profile?.country || "",
    user.profile?.linkedin || "",
    user.profile?.showInDirectory ? "Yes" : "No",
    user.profile?.showContact ? "Yes" : "No",
    user.createdAt ? new Date(user.createdAt).toISOString() : "",
    user.approvedAt ? new Date(user.approvedAt).toISOString() : "",
  ]);

  // Sanitize all cells
  const sanitizedHeaders = headers.map(sanitizeForCsv);
  const sanitizedRows = rows.map(row => row.map(sanitizeForCsv));

  return [sanitizedHeaders.join(","), ...sanitizedRows.map(r => r.join(","))].join("\n");
}

export async function GET(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rateLimitResult = await checkRateLimit(`export:alumni:${session.id}:${ip}`, { limit: 5, windowMs: 60 * 60 * 1000 });
  if (!rateLimitResult.allowed) {
    const headers = {
      "Retry-After": String(rateLimitResult.retryAfter),
      "X-RateLimit-Limit": "5",
      "X-RateLimit-Remaining": "0",
      "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
    };
    return fail("Too many export requests. Please try again later.", 429, headers);
  }

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const validated = querySchema.parse(Object.fromEntries(searchParams));

    const { q, batch, branch, lifeOnly, status, membershipType } = validated;

    const query = { role: "alumni" };

    if (status && status !== "all") query.status = status;
    if (membershipType && membershipType !== "all") query.membershipType = membershipType;
    if (lifeOnly === "true") query.membershipType = "life";
    if (batch) query.batch = parseInt(batch, 10);
    if (branch) query.branch = { $regex: branch, $options: "i" };
    if (q) {
      // Escape regex special characters to prevent ReDoS
      const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { name: { $regex: escapedQ, $options: "i" } },
        { email: { $regex: escapedQ, $options: "i" } },
        { "profile.company": { $regex: escapedQ, $options: "i" } },
        { "profile.city": { $regex: escapedQ, $options: "i" } },
      ];
    }

    // Cap at 10,000 rows
    const users = await User.find(query)
      .select("name email phone batch course branch membershipType lifeMemberId lifeMemberSince status profile createdAt approvedAt")
      .sort({ createdAt: -1 })
      .limit(10000)
      .lean();

    // Log the export activity
    await logActivity({
      adminId: session.id,
      action: "alumni_export",
      targetType: "alumni",
      targetId: "export",
      details: { filters: { q, batch, branch, lifeOnly, status, membershipType }, rowCount: users.length },
      request,
    });

    const csv = generateCsv(users);

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="alumni-export-${new Date().toISOString().slice(0, 10)}.csv"`,
        "X-RateLimit-Remaining": String(rateLimitResult.remaining),
        "X-RateLimit-Limit": "5",
        "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
      },
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/alumni/export GET] Error:", error);
    return fail("Failed to export alumni", 500);
  }
}