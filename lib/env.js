import { z } from "zod";

const envSchema = z.object({
  MONGODB_URI: z.string().url("MONGODB_URI must be a valid MongoDB connection string"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  ADMIN_EMAIL: z.string().email("ADMIN_EMAIL must be a valid email"),
  ADMIN_PASSWORD: z.string().min(8, "ADMIN_PASSWORD must be at least 8 characters"),
  R2_ACCOUNT_ID: z.string().min(1, "R2_ACCOUNT_ID is required"),
  R2_ACCESS_KEY_ID: z.string().min(1, "R2_ACCESS_KEY_ID is required"),
  R2_SECRET_ACCESS_KEY: z.string().min(1, "R2_SECRET_ACCESS_KEY is required"),
  R2_BUCKET: z.string().min(1, "R2_BUCKET is required"),
  R2_PUBLIC_URL: z.string().url("R2_PUBLIC_URL must be a valid URL"),
  R2_ENDPOINT: z.string().url("R2_ENDPOINT must be a valid URL"),
  NEXT_PUBLIC_SITE_URL: z.string().url("NEXT_PUBLIC_SITE_URL must be a valid URL"),
  // Optional email config
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().optional(),
});

let cachedEnv = null;

export function getEnv() {
  if (cachedEnv) return cachedEnv;

  // Check if we're in a build phase (Next.js build) or running scripts
  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
  const isDevPhase = process.env.NEXT_PHASE === "phase-development-server" || process.env.NEXT_PHASE === "phase-dev-server";
  const isScript = process.argv.some(arg =>
    arg.includes("seed") ||
    arg.includes("migrate") ||
    arg.includes("ensure-indexes") ||
    arg.includes("db:indexes")
  );
  const isEdgeRuntime = process.env.NEXT_RUNTIME === "edge";
  const isBrowser = typeof window !== "undefined";
  const isDevEnv = process.env.NODE_ENV === "development";

  // During build phase, dev server, or script execution, allow minimal env to avoid crashing
  // But in actual production runtime, require all variables
  const isBuildTime = isBuildPhase || isDevPhase || isDevEnv || isScript || isEdgeRuntime || isBrowser;

  if (isBuildTime) {
    // During build/scripts/dev, use env vars if available, otherwise use placeholders
    // This allows the build/dev to succeed but will fail at runtime if not configured
    cachedEnv = {
      MONGODB_URI: process.env.MONGODB_URI || (isBuildPhase || isDevPhase || isDevEnv ? "mongodb://localhost:27017/build" : ""),
      JWT_SECRET: process.env.JWT_SECRET || (isBuildPhase || isDevPhase || isDevEnv ? "build-time-secret-key-minimum-32-chars-long" : ""),
      ADMIN_EMAIL: process.env.ADMIN_EMAIL || (isBuildPhase || isDevPhase || isDevEnv ? "admin@example.com" : ""),
      ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || (isBuildPhase || isDevPhase || isDevEnv ? "buildpassword" : ""),
      R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID || (isBuildPhase || isDevPhase || isDevEnv ? "build" : ""),
      R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID || (isBuildPhase || isDevPhase || isDevEnv ? "build" : ""),
      R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY || (isBuildPhase || isDevPhase || isDevEnv ? "build" : ""),
      R2_BUCKET: process.env.R2_BUCKET || (isBuildPhase || isDevPhase || isDevEnv ? "build" : ""),
      R2_PUBLIC_URL: process.env.R2_PUBLIC_URL || (isBuildPhase || isDevPhase || isDevEnv ? "http://localhost" : ""),
      R2_ENDPOINT: process.env.R2_ENDPOINT || (isBuildPhase || isDevPhase || isDevEnv ? "http://localhost" : ""),
      NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || (isBuildPhase || isDevPhase || isDevEnv ? "http://localhost:3000" : ""),
      SMTP_HOST: process.env.SMTP_HOST || "",
      SMTP_PORT: process.env.SMTP_PORT || "",
      SMTP_USER: process.env.SMTP_USER || "",
      SMTP_PASS: process.env.SMTP_PASS || "",
      MAIL_FROM: process.env.MAIL_FROM || "",
    };
    return cachedEnv;
  }

  // Runtime: validate all required variables
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const missing = parsed.error.errors?.map((e) => `${e.path.join(".")}: ${e.message}`).join("\n") || "Unknown validation error";
    throw new Error(`Missing or invalid environment variables:\n${missing}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export const env = getEnv();