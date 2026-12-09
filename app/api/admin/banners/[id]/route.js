import { connectDB } from "@/lib/db.js";
import { Banner } from "@/models/Banner.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";
import { mediaUrl, deleteFromR2 } from "@/lib/media.js";
import { isValidObjectId } from "mongoose";
import { logActivity } from "@/lib/activity.js";

const bannerUpdateSchema = z.object({
  imageKey: z.string().optional(),
  imageUrl: z.string().url("Invalid image URL").optional(),
  title: z.string().max(100).optional(),
  subtitle: z.string().max(200).optional(),
  linkUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  order: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export async function GET(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return Response.json({ error: "Invalid banner ID" }, { status: 400 });
    }

    await connectDB();
    const banner = await Banner.findById(id).lean();
    if (!banner) {
      return Response.json({ error: "Banner not found" }, { status: 404 });
    }

    return Response.json({ ...banner, imageUrl: mediaUrl(banner.imageKey) || banner.imageUrl });
  } catch (error) {
    console.error("GET /api/admin/banners/[id] error:", error);
    return Response.json({ error: "Failed to fetch banner" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return Response.json({ error: "Invalid banner ID" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = bannerUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Banner.findById(id);
    if (!existing) {
      return Response.json({ error: "Banner not found" }, { status: 404 });
    }

    // If imageKey changed, delete old image from R2
    if (parsed.data.imageKey && parsed.data.imageKey !== existing.imageKey) {
      await deleteFromR2(existing.imageKey);
    }

    Object.assign(existing, parsed.data);
    await existing.save();

    await revalidateContent("banners");

    // Log activity
    await logActivity({
      action: "banner_update",
      entityType: "banner",
      entityId: existing._id.toString(),
      summary: `Updated banner`,
      meta: { title: existing.title, order: existing.order, isActive: existing.isActive },
    });

    return Response.json({ ...existing.toObject(), imageUrl: mediaUrl(existing.imageKey) || existing.imageUrl });
  } catch (error) {
    console.error("PATCH /api/admin/banners/[id] error:", error);
    return Response.json({ error: "Failed to update banner" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return Response.json({ error: "Invalid banner ID" }, { status: 400 });
    }

    await connectDB();
    const banner = await Banner.findByIdAndDelete(id);
    if (!banner) {
      return Response.json({ error: "Banner not found" }, { status: 404 });
    }

    // Delete image from R2
    if (banner.imageKey) {
      await deleteFromR2(banner.imageKey);
    }

    await revalidateContent("banners");

    // Log activity
    await logActivity({
      action: "banner_delete",
      entityType: "banner",
      entityId: id,
      summary: `Deleted banner`,
      meta: { title: banner.title },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/banners/[id] error:", error);
    return Response.json({ error: "Failed to delete banner" }, { status: 500 });
  }
}