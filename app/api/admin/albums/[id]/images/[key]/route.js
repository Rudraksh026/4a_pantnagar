export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Album } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { revalidateContent } from "@/lib/content";
import { deleteObject } from "@/lib/r2";

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id, key } = await params;
    const body = await request.json();

    const album = await Album.findById(id);
    if (!album) {
      return fail("Album not found", 404);
    }

    const imageIndex = album.images.findIndex((img) => img.key === key);
    if (imageIndex === -1) {
      return fail("Image not found in album", 404);
    }

    if (body.caption !== undefined) {
      album.images[imageIndex].caption = body.caption;
    }
    if (body.order !== undefined) {
      const [moved] = album.images.splice(imageIndex, 1);
      album.images.splice(body.order, 0, moved);
    }
    if (body.setAsCover === true) {
      album.coverUrl = album.images[imageIndex].url;
    }

    await album.save();
    revalidateContent("gallery");
    return ok({ album });
  } catch (error) {
    console.error("[admin/albums/[id]/images/[key] PATCH] Error:", error);
    return fail("Failed to update image", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id, key } = await params;

    const album = await Album.findById(id);
    if (!album) {
      return fail("Album not found", 404);
    }

    const imageIndex = album.images.findIndex((img) => img.key === key);
    if (imageIndex === -1) {
      return fail("Image not found in album", 404);
    }

    const wasCover = album.coverUrl === album.images[imageIndex].url;
    album.images.splice(imageIndex, 1);

    if (wasCover) {
      album.coverUrl = album.images[0]?.url || "";
    }

    await album.save();
    await deleteObject(key).catch((err) => console.error("R2 delete error:", err));

    revalidateContent("gallery");
    return ok({ album });
  } catch (error) {
    console.error("[admin/albums/[id]/images/[key] DELETE] Error:", error);
    return fail("Failed to delete image", 500);
  }
}