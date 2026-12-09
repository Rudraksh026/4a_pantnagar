export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB, isConnected } from "@/lib/db";

export async function GET() {
  const startTime = Date.now();

  if (!process.env.MONGODB_URI) {
    return Response.json({
      ok: true,
      db: false,
      note: "MONGODB_URI not configured (build time)",
      version: process.env.npm_package_version || "1.0.0",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    await connectDB();
    const dbLatency = Date.now() - startTime;

    return Response.json({
      ok: true,
      db: isConnected(),
      dbLatencyMs: dbLatency,
      version: process.env.npm_package_version || "1.0.0",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      },
    });
  } catch (error) {
    return Response.json({
      ok: false,
      db: false,
      error: "Database connection failed",
      version: process.env.npm_package_version || "1.0.0",
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}