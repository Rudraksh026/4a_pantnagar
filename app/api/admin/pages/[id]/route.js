import { connectDB } from "@/lib/db.js";
import { Page } from "@/models/Page.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";
import sanitizeHtml from "sanitize-html";
import { isValidObjectId } from "mongoose";
import { logActivity } from "@/lib/activity.js";

const pageUpdateSchema = z.object({
  title: z.string().min(1, "Title is required").max(200).optional(),
  slug: z.string().min(1, "Slug is required").max(100).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens only").optional(),
  content: z.string().optional(),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  isPublished: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

const reservedSlugs = ["admin", "dashboard", "api", "auth", "login", "register", "logout", "settings", "profile", "changepassword", "alumni", "banners", "navigation", "pages", "news", "events", "gallery", "videos"];

export async function GET(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return Response.json({ error: "Invalid page ID" }, { status: 400 });
    }

    await connectDB();
    const page = await Page.findById(id).lean();
    if (!page) {
      return Response.json({ error: "Page not found" }, { status: 404 });
    }

    return Response.json(page);
  } catch (error) {
    console.error("GET /api/admin/pages/[id] error:", error);
    return Response.json({ error: "Failed to fetch page" }, { status: 500 });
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
      return Response.json({ error: "Invalid page ID" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = pageUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Check reserved slugs
    if (parsed.data.slug && reservedSlugs.includes(parsed.data.slug.toLowerCase())) {
      return Response.json({ error: "This slug is reserved" }, { status: 400 });
    }

    await connectDB();
    const existing = await Page.findById(id);
    if (!existing) {
      return Response.json({ error: "Page not found" }, { status: 404 });
    }

    // Check duplicate slug (excluding self)
    if (parsed.data.slug && parsed.data.slug !== existing.slug) {
      const duplicate = await Page.findOne({ slug: parsed.data.slug });
      if (duplicate) {
        return Response.json({ error: "A page with this slug already exists" }, { status: 409 });
      }
    }

    // Sanitize HTML content if provided
    let sanitizedContent = existing.content;
    if (parsed.data.content !== undefined) {
      sanitizedContent = sanitizeHtml(parsed.data.content || "", {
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
    }

    Object.assign(existing, parsed.data, { content: sanitizedContent });
    await existing.save();

    await revalidateContent("pages");

    // Log activity
    await logActivity({
      action: "page_update",
      entityType: "page",
      entityId: existing._id.toString(),
      summary: `Updated page: ${existing.title}`,
      meta: { slug: existing.slug, isPublished: existing.isPublished },
    });

    return Response.json(existing);
  } catch (error) {
    console.error("PATCH /api/admin/pages/[id] error:", error);
    if (error.code === 11000) {
      return Response.json({ error: "A page with this slug already exists" }, { status: 409 });
    }
    return Response.json({ error: "Failed to update page" }, { status: 500 });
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
      return Response.json({ error: "Invalid page ID" }, { status: 400 });
    }

    await connectDB();
    const page = await Page.findByIdAndDelete(id);
    if (!page) {
      return Response.json({ error: "Page not found" }, { status: 404 });
    }

    await revalidateContent("pages");

    // Log activity
    await logActivity({
      action: "page_delete",
      entityType: "page",
      entityId: id,
      summary: `Deleted page: ${page.title}`,
      meta: { slug: page.slug },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/pages/[id] error:", error);
    return Response.json({ error: "Failed to delete page" }, { status: 500 });
  }
}