export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Album } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { logActivity } from "@/lib/activity";

const albumSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
  eventId: z.string().optional().nullable(),
  isPublished: z.boolean().default(false),
});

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
    const sort = searchParams.get("sort") || "-createdAt";

    const query = {};
    if (published !== null) query.isPublished = published === "true";
    if (search) {
      query.$or = [{ title: { $regex: search, $options: "i" } }];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [albums, total, publishedCount] = await Promise.all([
      Album.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      Album.countDocuments(query),
      Album.countDocuments({ isPublished: true }),
    ]);

    return ok({
      albums,
      total,
      published: publishedCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[admin/albums GET] Error:", error);
    return fail("Failed to fetch albums", 500);
  }
}

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = albumSchema.parse(body);

    const existing = await Album.findOne({ slug: validated.slug });
    if (existing) {
      return fail("An album with this slug already exists", 409);
    }

    const albumData = {
      ...validated,
      eventId: validated.eventId || undefined,
      images: [],
      coverUrl: "",
    };

    const album = await Album.create(albumData);
    revalidateContent("gallery");

    // Log activity
    await logActivity({
      action: "album_create",
      entityType: "album",
      entityId: album._id.toString(),
      summary: `Created album: ${album.title}`,
      meta: { slug: album.slug, isPublished: album.isPublished, eventId: album.eventId },
    });

    return ok({ album }, 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    if (error.code === 11000) {
      return fail("An album with this slug already exists", 409);
    }
    console.error("[admin/albums POST] Error:", error);
    return fail("Failed to create album", 500);
  }
}