export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { createUploadUrl } from "@/lib/r2.js";
import { checkRateLimit } from "@/lib/rateLimit.js";
import { z } from "zod";

const signSchema = z.object({
  folder: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/, "Folder must be lowercase alphanumeric with hyphens"),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  size: z.number().int().positive().max(5 * 1024 * 1024), // 5 MB
});

const ALLOWED_FOLDERS = ["banners", "news", "events", "gallery", "albums", "pages", "leaders", "resources", "featured-alumni", "settings", "profile", "videos", "navigation"];

export async function POST(request) {
  const { session, response } = await requireSession();
  if (response) return response;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rateLimitResult = await checkRateLimit(`upload:${session.id}:${ip}`, { limit: 20, windowMs: 60 * 60 * 1000 });
  if (!rateLimitResult.allowed) {
    const headers = {
      "Retry-After": String(rateLimitResult.retryAfter),
      "X-RateLimit-Limit": "20",
      "X-RateLimit-Remaining": "0",
      "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
    };
    return fail("Too many upload requests. Please try again later.", 429, headers);
  }

  try {
    const body = await request.json();
    const validated = signSchema.parse(body);

    // Enforce folder whitelist
    if (!ALLOWED_FOLDERS.includes(validated.folder)) {
      return fail("Invalid folder", 400);
    }

    const result = await createUploadUrl({
      folder: validated.folder,
      contentType: validated.contentType,
      size: validated.size,
    });

    return ok(result, 200, {
      "X-RateLimit-Remaining": String(rateLimitResult.remaining),
      "X-RateLimit-Limit": "20",
      "X-RateLimit-Reset": String(Math.ceil(rateLimitResult.resetAt / 1000)),
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[upload/sign] Error:", error);
    return fail("Failed to create upload URL", 500);
  }
}