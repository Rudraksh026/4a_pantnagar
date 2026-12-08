export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { News } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";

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

    // Check for duplicate slug if changing
    if (validated.slug) {
      const existing = await News.findOne({ slug: validated.slug, _id: { $ne: id } });
      if (existing) {
        return fail("A news article with this slug already exists", 409);
      }
    }

    const updateData = { ...validated };
    if (validated.publishedAt) updateData.publishedAt = new Date(validated.publishedAt);
    if (validated.coverUrl === "") delete updateData.coverUrl;

    // Auto-set publishedAt when publishing
    if (validated.isPublished === true) {
      const current = await News.findById(id).select("publishedAt isPublished").lean();
      if (current && !current.isPublished && !current.publishedAt) {
        updateData.publishedAt = new Date();
      }
    }

    const news = await News.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!news) {
      return fail("News article not found", 404);
    }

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

    // TODO: Delete associated cover image from R2 if coverKey exists

    return ok({ message: "News article deleted successfully" });
  } catch (error) {
    console.error("[admin/news/[id] DELETE] Error:", error);
    return fail("Failed to delete news article", 500);
  }
}