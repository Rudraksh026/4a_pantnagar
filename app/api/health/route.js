export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB, isConnected } from "@/lib/db";

export async function GET() {
  if (!process.env.MONGODB_URI) {
    return Response.json({ ok: true, db: false, note: "MONGODB_URI not configured (build time)" });
  }

  try {
    await connectDB();
    return Response.json({ ok: true, db: isConnected() });
  } catch {
    return Response.json({ ok: false, db: false }, { status: 500 });
  }
}