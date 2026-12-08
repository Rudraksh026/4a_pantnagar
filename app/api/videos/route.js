import { connectDB } from "@/lib/db";
import { Video } from "@/models";
import { ok, fail } from "@/lib/api";

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "12", 10);

    const query = { isPublished: true };

    const total = await Video.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const videos = await Video.find(query)
      .sort({ order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return ok({ videos, total, totalPages, page, limit });
  } catch (err) {
    console.error("GET /api/videos error:", err);
    return fail("Failed to fetch videos", 500);
  }
}