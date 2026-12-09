export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { News } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { deleteObject } from "@/lib/r2";
import sanitizeHtml from "sanitize-html";
import { logActivity } from "@/lib/activity";

const updateNewsSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  summary: z.string().max(500).optional(),
  content: z.string().optional(),
  coverKey: z.string().optional(),
  coverUrl: z.string().url().optional().or(z.literal("")),
  publishedAt: z.string().datetime().optional().nullable(),
  isPublished: z.boolean().optional(),
});

const SANITIZE_OPTIONS = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "br", "strong", "em", "u", "strike", "blockquote",
    "ul", "ol", "li",
    "a", "img",
    "code", "pre",
    "hr",
  ],
  allowedAttributes: {
    "a": ["href", "target", "rel", "title"],
    "img": ["src", "alt", "title", "width", "height", "loading"],
    "*": ["class", "id"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedClasses: {
    "*": ["*"],
  },
  transformTags: {
    "a": sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
  },
};

function sanitizeContent(html) {
  if (!html) return "";
  return sanitizeHtml(html, SANITIZE_OPTIONS);
}

export async function GET(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const news = await News.findById(id).lean();

    if (!news) {
      return fail("News article not found", 404);
    }

    return ok({ news });
  } catch (error) {
    console.error("[admin/news/[id] GET] Error:", error);
    return fail("Failed to fetch news article", 500);
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateNewsSchema.parse(body);

    if (validated.slug) {
      const existing = await News.findOne({ slug: validated.slug, _id: { $ne: id } });
      if (existing) {
        return fail("A news article with this slug already exists", 409);
      }
    }

    const updateData = { ...validated };
    if (validated.content !== undefined) {
      updateData.content = sanitizeContent(validated.content);
    }
    if (validated.publishedAt) updateData.publishedAt = new Date(validated.publishedAt);
    if (validated.coverUrl === "") delete updateData.coverUrl;

    if (validated.isPublished === true) {
      const current = await News.findById(id).select("publishedAt isPublished").lean();
      if (current && !current.isPublished && !current.publishedAt) {
        updateData.publishedAt = new Date();
      }
    }

    if (validated.coverKey && validated.coverKey !== "") {
      const current = await News.findById(id).select("coverKey").lean();
      if (current && current.coverKey && current.coverKey !== validated.coverKey) {
        await deleteObject(current.coverKey).catch((err) => console.error("R2 delete error:", err));
      }
    }

    const news = await News.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!news) {
      return fail("News article not found", 404);
    }

    revalidateContent("news");
    revalidateContent("home");

    // Log activity
    await logActivity({
      action: "news_update",
      entityType: "news",
      entityId: news._id.toString(),
      summary: `Updated news article: ${news.title}`,
      meta: { slug: news.slug, isPublished: news.isPublished },
    });

    return ok({ news });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    if (error.code === 11000) {
      return fail("A news article with this slug already exists", 409);
    }
    console.error("[admin/news/[id] PATCH] Error:", error);
    return fail("Failed to update news article", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const news = await News.findByIdAndDelete(id);

    if (!news) {
      return fail("News article not found", 404);
    }

    if (news.coverKey) {
      await deleteObject(news.coverKey).catch((err) => console.error("R2 delete error:", err));
    }

    revalidateContent("news");
    revalidateContent("home");

    // Log activity
    await logActivity({
      action: "news_delete",
      entityType: "news",
      entityId: id,
      summary: `Deleted news article: ${news.title}`,
      meta: { slug: news.slug },
    });

    return ok({ message: "News article deleted successfully" });
  } catch (error) {
    console.error("[admin/news/[id] DELETE] Error:", error);
    return fail("Failed to delete news article", 500);
  }
}