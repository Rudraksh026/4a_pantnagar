export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Event } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";

const updateEventSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().optional(),
  coverKey: z.string().optional(),
  coverUrl: z.string().url().optional().or(z.literal("")),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional().nullable(),
  venue: z.string().max(200).optional(),
  registrationUrl: z.string().url().optional().or(z.literal("")),
  isPublished: z.boolean().optional(),
});

export async function GET(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const event = await Event.findById(id).lean();

    if (!event) {
      return fail("Event not found", 404);
    }

    return ok({ event });
  } catch (error) {
    console.error("[admin/events/[id] GET] Error:", error);
    return fail("Failed to fetch event", 500);
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateEventSchema.parse(body);

    // Check for duplicate slug if changing
    if (validated.slug) {
      const existing = await Event.findOne({ slug: validated.slug, _id: { $ne: id } });
      if (existing) {
        return fail("An event with this slug already exists", 409);
      }
    }

    const updateData = { ...validated };
    if (validated.startDate) updateData.startDate = new Date(validated.startDate);
    if (validated.endDate) updateData.endDate = new Date(validated.endDate);
    if (validated.coverUrl === "") delete updateData.coverUrl;
    if (validated.registrationUrl === "") delete updateData.registrationUrl;

    const event = await Event.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!event) {
      return fail("Event not found", 404);
    }

    return ok({ event });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    if (error.code === 11000) {
      return fail("An event with this slug already exists", 409);
    }
    console.error("[admin/events/[id] PATCH] Error:", error);
    return fail("Failed to update event", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return fail("Event not found", 404);
    }

    // TODO: Delete associated cover image from R2 if coverKey exists
    // TODO: Delete associated albums

    return ok({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("[admin/events/[id] DELETE] Error:", error);
    return fail("Failed to delete event", 500);
  }
}