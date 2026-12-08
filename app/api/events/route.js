import { connectDB } from "@/lib/db";
import { Event } from "@/models";
import { ok, fail } from "@/lib/api";

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const sort = searchParams.get("sort") || "-startDate";
    const search = searchParams.get("search") || "";
    const upcoming = searchParams.get("upcoming") === "true";

    const query = { isPublished: true };

    if (upcoming) {
      query.startDate = { $gte: new Date() };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { venue: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Event.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const events = await Event.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return ok({ events, total, totalPages, page, limit });
  } catch (err) {
    console.error("GET /api/events error:", err);
    return fail("Failed to fetch events", 500);
  }
}