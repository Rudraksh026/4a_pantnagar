export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Event } from "@/models";
import { Album } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { deleteObject } from "@/lib/r2";
import sanitizeHtml from "sanitize-html";
import { logActivity } from "@/lib/activity";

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
}).refine((data) => {
  if (data.endDate && data.startDate) {
    return new Date(data.endDate) >= new Date(data.startDate);
  }
  return true;
}, { message: "End date must not be before start date", path: ["endDate"] });

const SANITIZE_OPTIONS = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "br", "strong", "em", "u", "strike", "blockquote",
    "ul", "ol", "li",
    "a", "img",
    "code", "pre",
    "hr",
  ],
  allowedAttributes: {
    "a": ["href", "target", "rel", "title"],
    "img": ["src", "alt", "title", "width", "height", "loading"],
    "*": ["class", "id"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedClasses: {
    "*": ["*"],
  },
  transformTags: {
    "a": sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
  },
};

function sanitizeContent(html) {
  if (!html) return "";
  return sanitizeHtml(html, SANITIZE_OPTIONS);
}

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

    if (validated.slug) {
      const existing = await Event.findOne({ slug: validated.slug, _id: { $ne: id } });
      if (existing) {
        return fail("An event with this slug already exists", 409);
      }
    }

    if (validated.endDate && validated.startDate) {
      if (new Date(validated.endDate) < new Date(validated.startDate)) {
        return fail("End date must not be before start date", 400);
      }
    } else if (validated.endDate) {
      const current = await Event.findById(id).select("startDate").lean();
      if (current && new Date(validated.endDate) < new Date(current.startDate)) {
        return fail("End date must not be before start date", 400);
      }
    } else if (validated.startDate) {
      const current = await Event.findById(id).select("endDate").lean();
      if (current && current.endDate && new Date(validated.startDate) > new Date(current.endDate)) {
        return fail("Start date must not be after end date", 400);
      }
    }

    const updateData = { ...validated };
    if (validated.description !== undefined) {
      updateData.description = sanitizeContent(validated.description);
    }
    if (validated.startDate) updateData.startDate = new Date(validated.startDate);
    if (validated.endDate) updateData.endDate = new Date(validated.endDate);
    if (validated.coverUrl === "") delete updateData.coverUrl;
    if (validated.registrationUrl === "") delete updateData.registrationUrl;

    if (validated.coverKey && validated.coverKey !== "") {
      const current = await Event.findById(id).select("coverKey").lean();
      if (current && current.coverKey && current.coverKey !== validated.coverKey) {
        await deleteObject(current.coverKey).catch((err) => console.error("R2 delete error:", err));
      }
    }

    const event = await Event.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!event) {
      return fail("Event not found", 404);
    }

    revalidateContent("events");
    revalidateContent("home");

    // Log activity
    await logActivity({
      action: "event_update",
      entityType: "event",
      entityId: event._id.toString(),
      summary: `Updated event: ${event.title}`,
      meta: { slug: event.slug, isPublished: event.isPublished },
    });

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

    if (event.coverKey) {
      await deleteObject(event.coverKey).catch((err) => console.error("R2 delete error:", err));
    }

    const albums = await Album.find({ eventId: id }).lean();
    for (const album of albums) {
      if (album.images && album.images.length > 0) {
        await Promise.all(
          album.images.map((img) => deleteObject(img.key).catch((err) => console.error("R2 delete error:", err)))
        );
      }
      await Album.findByIdAndDelete(album._id);
    }

    revalidateContent("events");
    revalidateContent("gallery");
    revalidateContent("home");

    // Log activity
    await logActivity({
      action: "event_delete",
      entityType: "event",
      entityId: id,
      summary: `Deleted event: ${event.title}`,
      meta: { slug: event.slug },
    });

    return ok({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("[admin/events/[id] DELETE] Error:", error);
    return fail("Failed to delete event", 500);
  }
}