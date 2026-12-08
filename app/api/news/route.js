import { connectDB } from "@/lib/db";
import { News } from "@/models";
import { ok, fail } from "@/lib/api";

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const sort = searchParams.get("sort") || "-publishedAt";
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const query = { isPublished: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { summary: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    // Category filtering would need a category field in the model
    // For now, we'll leave it for future enhancement

    const total = await News.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const news = await News.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return ok({ news, total, totalPages, page, limit });
  } catch (err) {
    console.error("GET /api/news error:", err);
    return fail("Failed to fetch news", 500);
  }
}