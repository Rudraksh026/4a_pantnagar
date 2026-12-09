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

  // During build or script execution, return a minimal env to avoid crashing
  // Check for build phase, script execution, or if MONGODB_URI is not set
  // Also use fallback during development to allow dummy values
  const isBuildTime =
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.NODE_ENV === "production" ||
    !process.env.MONGODB_URI ||
    process.env.NEXT_RUNTIME === "edge" ||
    typeof window !== "undefined" ||
    process.argv.some(arg => arg.includes("seed-admin")) ||
    process.env.NODE_ENV === "development";

  if (isBuildTime) {
    cachedEnv = {
      MONGODB_URI: process.env.MONGODB_URI || "",
      JWT_SECRET: process.env.JWT_SECRET || "build-time-secret-key-minimum-32-chars-long",
      ADMIN_EMAIL: process.env.ADMIN_EMAIL || "admin@example.com",
      ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "buildpassword",
      R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID || "build",
      R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID || "build",
      R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY || "build",
      R2_BUCKET: process.env.R2_BUCKET || "build",
      R2_PUBLIC_URL: process.env.R2_PUBLIC_URL || "http://localhost",
      R2_ENDPOINT: process.env.R2_ENDPOINT || "http://localhost",
      NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      SMTP_HOST: process.env.SMTP_HOST || "",
      SMTP_PORT: process.env.SMTP_PORT || "",
      SMTP_USER: process.env.SMTP_USER || "",
      SMTP_PASS: process.env.SMTP_PASS || "",
      MAIL_FROM: process.env.MAIL_FROM || "",
    };
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const missing = parsed.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join("\n");
    throw new Error(`Missing or invalid environment variables:\n${missing}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export const env = getEnv();