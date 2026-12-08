export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Album } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";

const imagesSchema = z.object({
  images: z.array(
    z.object({
      key: z.string().min(1).regex(/^gallery\//),
      caption: z.string().max(500).optional(),
    })
  ).min(1).max(10),
});

export async function POST(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = imagesSchema.parse(body);

    const album = await Album.findById(id);
    if (!album) {
      return fail("Album not found", 404);
    }

    if (album.images.length + validated.images.length > 100) {
      return fail("Album cannot have more than 100 images", 400);
    }

    const newImages = validated.images.map((img) => ({
      key: img.key,
      url: `${process.env.R2_PUBLIC_URL}/${img.key}`,
      caption: img.caption || "",
    }));

    album.images.push(...newImages);
    if (!album.coverUrl && newImages.length > 0) {
      album.coverUrl = newImages[0].url;
    }
    await album.save();

    revalidateContent("gallery");
    return ok({ album }, 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/albums/[id]/images POST] Error:", error);
    return fail("Failed to add images to album", 500);
  }
}