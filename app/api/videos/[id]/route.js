import { connectDB } from "@/lib/db";
import { Video } from "@/models";
import { ok, fail } from "@/lib/api";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    // Try to find by slug first, then by ID
    let video = await Video.findOne({ slug: id, isPublished: true }).lean();
    if (!video) {
      video = await Video.findOne({ _id: id, isPublished: true }).lean();
    }

    if (!video) {
      return fail("Video not found", 404);
    }

    return ok({ video });
  } catch (err) {
    console.error("GET /api/videos/[id] error:", err);
    return fail("Failed to fetch video", 500);
  }
}