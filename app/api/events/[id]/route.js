import { connectDB } from "@/lib/db";
import { Event } from "@/models";
import { ok, fail } from "@/lib/api";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    // Try to find by slug first, then by ID
    let event = await Event.findOne({ slug: id, isPublished: true }).lean();
    if (!event) {
      event = await Event.findOne({ _id: id, isPublished: true }).lean();
    }

    if (!event) {
      return fail("Event not found", 404);
    }

    return ok({ event });
  } catch (err) {
    console.error("GET /api/events/[id] error:", err);
    return fail("Failed to fetch event", 500);
  }
}