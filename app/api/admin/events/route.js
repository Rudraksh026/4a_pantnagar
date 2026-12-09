export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Event } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import sanitizeHtml from "sanitize-html";
import { logActivity } from "@/lib/activity";

const eventSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  coverKey: z.string().optional(),
  coverUrl: z.string().url().optional().or(z.literal("")),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional().nullable(),
  venue: z.string().max(200).optional(),
  registrationUrl: z.string().url().optional().or(z.literal("")),
  isPublished: z.boolean().default(false),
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

export async function GET(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const published = searchParams.get("published");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "-startDate";

    const query = {};
    if (published !== null) query.isPublished = published === "true";
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { venue: { $regex: search, $options: "i" } },
      ];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [events, total, publishedCount] = await Promise.all([
      Event.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      Event.countDocuments(query),
      Event.countDocuments({ isPublished: true }),
    ]);

    return ok({
      events,
      total,
      published: publishedCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[admin/events GET] Error:", error);
    return fail("Failed to fetch events", 500);
  }
}

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = eventSchema.parse(body);

    const existing = await Event.findOne({ slug: validated.slug });
    if (existing) {
      return fail("An event with this slug already exists", 409);
    }

    const eventData = {
      ...validated,
      description: sanitizeContent(validated.description),
      startDate: new Date(validated.startDate),
      endDate: validated.endDate ? new Date(validated.endDate) : undefined,
      coverUrl: validated.coverUrl || undefined,
      registrationUrl: validated.registrationUrl || undefined,
    };

    const event = await Event.create(eventData);
    revalidateContent("events");
    revalidateContent("home");

    // Log activity
    await logActivity({
      action: "event_create",
      entityType: "event",
      entityId: event._id.toString(),
      summary: `Created event: ${event.title}`,
      meta: { slug: event.slug, isPublished: event.isPublished },
    });

    return ok({ event }, 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    if (error.code === 11000) {
      return fail("An event with this slug already exists", 409);
    }
    console.error("[admin/events POST] Error:", error);
    return fail("Failed to create event", 500);
  }
}