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

const updateVideoSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  youtubeUrl: z.string().min(1).optional(),
  description: z.string().optional(),
  isPublished: z.boolean().optional(),
  order: z.number().int().optional(),
});

export async function GET(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const video = await Video.findById(id).lean();

    if (!video) {
      return fail("Video not found", 404);
    }

    return ok({ video });
  } catch (error) {
    console.error("[admin/videos/[id] GET] Error:", error);
    return fail("Failed to fetch video", 500);
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateVideoSchema.parse(body);

    const updateData = { ...validated };
    if (validated.youtubeUrl) {
      const ytValidation = validateYouTubeUrl(validated.youtubeUrl);
      if (!ytValidation.valid) {
        return fail(ytValidation.error, 400);
      }
      updateData.youtubeId = ytValidation.youtubeId;
    }

    if (validated.title) {
      updateData.slug = await generateVideoSlug(validated.title, id);
    }

    const video = await Video.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!video) {
      return fail("Video not found", 404);
    }

    revalidateContent("videos");

    // Log activity
    await logActivity({
      action: "video_update",
      entityType: "video",
      entityId: video._id.toString(),
      summary: `Updated video: ${video.title}`,
      meta: { slug: video.slug, isPublished: video.isPublished, youtubeId: video.youtubeId },
    });

    return ok({ video });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/videos/[id] PATCH] Error:", error);
    return fail("Failed to update video", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const video = await Video.findByIdAndDelete(id);

    if (!video) {
      return fail("Video not found", 404);
    }

    revalidateContent("videos");

    // Log activity
    await logActivity({
      action: "video_delete",
      entityType: "video",
      entityId: id,
      summary: `Deleted video: ${video.title}`,
      meta: { slug: video.slug },
    });

    return ok({ message: "Video deleted successfully" });
  } catch (error) {
    console.error("[admin/videos/[id] DELETE] Error:", error);
    return fail("Failed to delete video", 500);
  }
}