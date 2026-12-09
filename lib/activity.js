import { connectDB } from "@/lib/db.js";
import { ActivityLog } from "@/models";

const SENSITIVE_FIELDS = ["password", "passwordHash", "token", "secret", "email"];

function sanitizeMeta(meta) {
  if (!meta || typeof meta !== "object") return meta;

  const sanitized = { ...meta };
  for (const key of Object.keys(sanitized)) {
    const lowerKey = key.toLowerCase();
    if (SENSITIVE_FIELDS.some((f) => lowerKey.includes(f))) {
      sanitized[key] = "[REDACTED]";
    } else if (typeof sanitized[key] === "object" && sanitized[key] !== null) {
      sanitized[key] = sanitizeMeta(sanitized[key]);
    }
  }
  return sanitized;
}

export async function logActivity({ action, entityType, entityId, summary, meta }) {
  try {
    await connectDB();

    const sanitizedMeta = sanitizeMeta(meta);

    await ActivityLog.create({
      action,
      entityType,
      entityId,
      summary: summary?.slice(0, 200),
      meta: sanitizedMeta,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("[activity] Failed to log activity:", error);
  }
}