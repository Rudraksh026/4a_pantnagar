import { connectDB } from "@/lib/db";
import { News } from "@/models";
import { ok, fail } from "@/lib/api";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    // Try to find by slug first, then by ID
    let article = await News.findOne({ slug: id, isPublished: true }).lean();
    if (!article) {
      article = await News.findOne({ _id: id, isPublished: true }).lean();
    }

    if (!article) {
      return fail("Article not found", 404);
    }

    return ok({ news: article });
  } catch (err) {
    console.error("GET /api/news/[id] error:", err);
    return fail("Failed to fetch article", 500);
  }
}