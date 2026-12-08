import { connectDB } from "@/lib/db";
import { Event } from "@/models";
import { ok, fail } from "@/lib/api";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;
    const event = await Event.findOne({ _id: id, isPublished: true }).lean();

    if (!event) {
      return fail("Event not found", 404);
    }

    return ok({ event });
  } catch (err) {
    console.error("GET /api/events/[id] error:", err);
    return fail("Failed to fetch event", 500);
  }
}