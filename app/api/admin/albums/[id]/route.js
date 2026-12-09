export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Album } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { deleteObject } from "@/lib/r2";
import { logActivity } from "@/lib/activity";

const updateAlbumSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  eventId: z.string().optional().nullable(),
  isPublished: z.boolean().optional(),
});

export async function GET(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const album = await Album.findById(id).lean();

    if (!album) {
      return fail("Album not found", 404);
    }

    return ok({ album });
  } catch (error) {
    console.error("[admin/albums/[id] GET] Error:", error);
    return fail("Failed to fetch album", 500);
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateAlbumSchema.parse(body);

    if (validated.slug) {
      const existing = await Album.findOne({ slug: validated.slug, _id: { $ne: id } });
      if (existing) {
        return fail("An album with this slug already exists", 409);
      }
    }

    const updateData = { ...validated };
    if (validated.eventId === "") delete updateData.eventId;

    const album = await Album.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!album) {
      return fail("Album not found", 404);
    }

    revalidateContent("gallery");

    // Log activity
    await logActivity({
      action: "album_update",
      entityType: "album",
      entityId: album._id.toString(),
      summary: `Updated album: ${album.title}`,
      meta: { slug: album.slug, isPublished: album.isPublished, eventId: album.eventId },
    });

    return ok({ album });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    if (error.code === 11000) {
      return fail("An album with this slug already exists", 409);
    }
    console.error("[admin/albums/[id] PATCH] Error:", error);
    return fail("Failed to update album", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const album = await Album.findByIdAndDelete(id);

    if (!album) {
      return fail("Album not found", 404);
    }

    // Delete all images from R2
    if (album.images && album.images.length > 0) {
      await Promise.all(
        album.images.map((img) => deleteObject(img.key).catch((err) => console.error("R2 delete error:", err)))
      );
    }

    revalidateContent("gallery");

    // Log activity
    await logActivity({
      action: "album_delete",
      entityType: "album",
      entityId: id,
      summary: `Deleted album: ${album.title}`,
      meta: { slug: album.slug },
    });

    return ok({ message: "Album deleted successfully" });
  } catch (error) {
    console.error("[admin/albums/[id] DELETE] Error:", error);
    return fail("Failed to delete album", 500);
  }
}