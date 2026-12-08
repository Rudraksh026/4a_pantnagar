import { connectDB } from "@/lib/db";
import { Album } from "@/models";
import { ok, fail } from "@/lib/api";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    // Try to find by slug first, then by ID
    let album = await Album.findOne({ slug: id, isPublished: true }).lean();
    if (!album) {
      album = await Album.findOne({ _id: id, isPublished: true }).lean();
    }

    if (!album) {
      return fail("Album not found", 404);
    }

    return ok({ album });
  } catch (err) {
    console.error("GET /api/gallery/[id] error:", err);
    return fail("Failed to fetch album", 500);
  }
}