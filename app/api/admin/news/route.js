export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { News } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import sanitizeHtml from "sanitize-html";

const newsSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
  summary: z.string().max(500).optional(),
  content: z.string().optional(),
  coverKey: z.string().optional(),
  coverUrl: z.string().url().optional().or(z.literal("")),
  publishedAt: z.string().datetime().optional().nullable(),
  isPublished: z.boolean().default(false),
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

export async function GET(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const published = searchParams.get("published");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "-publishedAt";

    const query = {};
    if (published !== null) query.isPublished = published === "true";
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { summary: { $regex: search, $options: "i" } },
      ];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [news, total, publishedCount] = await Promise.all([
      News.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      News.countDocuments(query),
      News.countDocuments({ isPublished: true }),
    ]);

    return ok({
      news,
      total,
      published: publishedCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[admin/news GET] Error:", error);
    return fail("Failed to fetch news", 500);
  }
}

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = newsSchema.parse(body);

    const existing = await News.findOne({ slug: validated.slug });
    if (existing) {
      return fail("A news article with this slug already exists", 409);
    }

    const newsData = {
      ...validated,
      content: sanitizeContent(validated.content),
      publishedAt: validated.publishedAt ? new Date(validated.publishedAt) : (validated.isPublished ? new Date() : undefined),
      coverUrl: validated.coverUrl || undefined,
    };

    const news = await News.create(newsData);
    revalidateContent("news");
    revalidateContent("home");

    // Log activity
    await logActivity({
      action: "news_create",
      entityType: "news",
      entityId: news._id.toString(),
      summary: `Created news article: ${news.title}`,
      meta: { slug: news.slug, isPublished: news.isPublished },
    });

    return ok({ news }, 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    if (error.code === 11000) {
      return fail("A news article with this slug already exists", 409);
    }
    console.error("[admin/news POST] Error:", error);
    return fail("Failed to create news article", 500);
  }
}