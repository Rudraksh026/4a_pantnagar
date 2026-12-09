export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { ActivityLog } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { logActivity } from "@/lib/activity";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rateLimit.js";

const querySchema = z.object({
  action: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  adminId: z.string().optional(),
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

function generateCsv(logs) {
  const headers = ["Date", "Admin Name", "Admin Email", "Action", "Target Type", "Target ID", "Details", "IP Address", "User Agent"];
  const rows = logs.map(log => [
    new Date(log.createdAt).toISOString(),
    log.admin?.name || "",
    log.admin?.email || "",
    log.action,
    log.targetType || "",
    log.targetId || "",
    log.details ? JSON.stringify(log.details) : "",
    log.ipAddress || "",
    log.userAgent || "",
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
  const rateLimitResult = await checkRateLimit(`export:activity:${session.id}:${ip}`, { limit: 5, windowMs: 60 * 60 * 1000 });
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

    const { action, dateFrom, dateTo, adminId } = validated;

    const query = {};

    if (action) query.action = action;
    if (adminId) query.admin = adminId;
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const endDate = new Date(dateTo);
        endDate.setHours(23, 59, 59, 999);
        query.createdAt.$lte = endDate;
      }
    }

    // Cap at 10,000 rows
    const logs = await ActivityLog.find(query)
      .populate("admin", "name email")
      .sort({ createdAt: -1 })
      .limit(10000)
      .lean();

    // Log the export activity
    await logActivity({
      adminId: session.id,
      action: "alumni_export",
      targetType: "activity_log",
      targetId: "export",
      details: { filters: { action, dateFrom, dateTo, adminId }, rowCount: logs.length },
      request,
    });

    const csv = generateCsv(logs);

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="activity-logs-${new Date().toISOString().slice(0, 10)}.csv"`,
        "X-RateLimit-Remaining": String(rateLimitResult.remaining),
        "X-RateLimit-Limit": "5",
        "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
      },
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/activity/export GET] Error:", error);
    return fail("Failed to export activity logs", 500);
  }
}