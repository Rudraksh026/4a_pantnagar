export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Resource } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { logActivity } from "@/lib/activity";

const resourceSchema = z.object({
  title: z.string().min(1).max(150),
  description: z.string().min(1).max(500),
  imageKey: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  link: z.string().max(500).optional(),
  category: z.string().min(1).max(100),
  order: z.number().int().default(0),
  isPublished: z.boolean().default(false),
});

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
    const sort = searchParams.get("sort") || "order";

    const query = {};
    if (published !== null) query.isPublished = published === "true";
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [resources, total, publishedCount] = await Promise.all([
      Resource.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      Resource.countDocuments(query),
      Resource.countDocuments({ isPublished: true }),
    ]);

    return ok({
      resources,
      total,
      published: publishedCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[admin/resources GET] Error:", error);
    return fail("Failed to fetch resources", 500);
  }
}

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = resourceSchema.parse(body);

    const resourceData = {
      ...validated,
      imageUrl: validated.imageUrl || undefined,
    };

    const resource = await Resource.create(resourceData);
    revalidateContent("resources");
    revalidateContent("home");

    await logActivity({
      action: "resource_create",
      entityType: "resource",
      entityId: resource._id.toString(),
      summary: `Created resource: ${resource.title}`,
      meta: { category: resource.category, isPublished: resource.isPublished },
    });

    return ok({ resource }, 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/resources POST] Error:", error);
    return fail("Failed to create resource", 500);
  }
}