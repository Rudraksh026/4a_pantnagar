export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Video } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { validateYouTubeUrl } from "@/lib/youtube";
import { generateVideoSlug } from "@/lib/slug";
import { logActivity } from "@/lib/activity";

const videoSchema = z.object({
  title: z.string().min(1).max(200),
  youtubeUrl: z.string().min(1),
  description: z.string().optional(),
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
    const sort = searchParams.get("sort") || "order";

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

    const [videos, total, publishedCount] = await Promise.all([
      Video.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      Video.countDocuments(query),
      Video.countDocuments({ isPublished: true }),
    ]);

    return ok({
      videos,
      total,
      published: publishedCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[admin/videos GET] Error:", error);
    return fail("Failed to fetch videos", 500);
  }
}

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = videoSchema.parse(body);

    const ytValidation = validateYouTubeUrl(validated.youtubeUrl);
    if (!ytValidation.valid) {
      return fail(ytValidation.error, 400);
    }

    const maxOrder = await Video.findOne().sort({ order: -1 }).select("order").lean();
    const nextOrder = (maxOrder?.order || 0) + 1;

    const slug = await generateVideoSlug(validated.title);

    const videoData = {
      ...validated,
      slug,
      youtubeId: ytValidation.youtubeId,
      order: nextOrder,
    };

    const video = await Video.create(videoData);
    revalidateContent("videos");

    // Log activity
    await logActivity({
      action: "video_create",
      entityType: "video",
      entityId: video._id.toString(),
      summary: `Created video: ${video.title}`,
      meta: { slug: video.slug, isPublished: video.isPublished, youtubeId: video.youtubeId },
    });

    return ok({ video }, 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    if (error.code === 11000) {
      return fail("A video with this slug already exists", 409);
    }
    console.error("[admin/videos POST] Error:", error);
    return fail("Failed to create video", 500);
  }
}