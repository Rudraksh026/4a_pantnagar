import { connectDB } from "@/lib/db.js";
import { Page } from "@/models/Page.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";
import sanitizeHtml from "sanitize-html";
import { logActivity } from "@/lib/activity.js";

const pageSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  slug: z.string().min(1, "Slug is required").max(100).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens only"),
  content: z.string().optional(),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  isPublished: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

const reservedSlugs = ["admin", "dashboard", "api", "auth", "login", "register", "logout", "settings", "profile", "changepassword", "alumni", "banners", "navigation", "pages", "news", "events", "gallery", "videos"];

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const pages = await Page.find().sort({ order: 1, createdAt: -1 }).lean();
    return Response.json(pages);
  } catch (error) {
    console.error("GET /api/admin/pages error:", error);
    return Response.json({ error: "Failed to fetch pages" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = pageSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Check reserved slugs
    if (reservedSlugs.includes(parsed.data.slug.toLowerCase())) {
      return Response.json({ error: "This slug is reserved" }, { status: 400 });
    }

    // Check duplicate slug
    await connectDB();
    const existing = await Page.findOne({ slug: parsed.data.slug });
    if (existing) {
      return Response.json({ error: "A page with this slug already exists" }, { status: 409 });
    }

    // Sanitize HTML content
    const sanitizedContent = sanitizeHtml(parsed.data.content || "", {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "video", "source", "iframe", "figure", "figcaption", "table", "thead", "tbody", "tr", "th", "td", "caption"]),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        img: ["src", "alt", "width", "height", "loading"],
        video: ["src", "controls", "width", "height", "poster"],
        source: ["src", "type"],
        iframe: ["src", "width", "height", "frameborder", "allowfullscreen"],
        th: ["scope"],
        td: ["colspan", "rowspan"],
      },
      allowedIframeHostnames: ["www.youtube.com", "youtube.com", "player.vimeo.com", "vimeo.com"],
    });

    const page = await Page.create({
      ...parsed.data,
      content: sanitizedContent,
    });

    await revalidateContent("pages");

    // Log activity
    await logActivity({
      action: "page_create",
      entityType: "page",
      entityId: page._id.toString(),
      summary: `Created page: ${page.title}`,
      meta: { slug: page.slug, isPublished: page.isPublished },
    });

    return Response.json(page, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/pages error:", error);
    if (error.code === 11000) {
      return Response.json({ error: "A page with this slug already exists" }, { status: 409 });
    }
    return Response.json({ error: "Failed to create page" }, { status: 500 });
  }
}