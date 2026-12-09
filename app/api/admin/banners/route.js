import { connectDB } from "@/lib/db.js";
import { Banner } from "@/models/Banner.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";
import { mediaUrl } from "@/lib/media.js";
import { logActivity } from "@/lib/activity.js";

const bannerSchema = z.object({
  imageKey: z.string().min(1, "Image is required"),
  imageUrl: z.string().url("Invalid image URL"),
  title: z.string().max(100).optional(),
  subtitle: z.string().max(200).optional(),
  linkUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  order: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const banners = await Banner.find().sort({ order: 1, createdAt: -1 }).lean();

    const bannersWithUrl = banners.map((b) => ({
      ...b,
      imageUrl: mediaUrl(b.imageKey) || b.imageUrl,
    }));

    return Response.json(bannersWithUrl);
  } catch (error) {
    console.error("GET /api/admin/banners error:", error);
    return Response.json({ error: "Failed to fetch banners" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = bannerSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    const banner = await Banner.create(parsed.data);

    await revalidateContent("banners");

    // Log activity
    await logActivity({
      action: "banner_create",
      entityType: "banner",
      entityId: banner._id.toString(),
      summary: `Created banner`,
      meta: { title: banner.title, order: banner.order, isActive: banner.isActive },
    });

    return Response.json({ ...banner.toObject(), imageUrl: mediaUrl(banner.imageKey) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/banners error:", error);
    return Response.json({ error: "Failed to create banner" }, { status: 500 });
  }
}