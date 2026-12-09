export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Leader } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { logActivity } from "@/lib/activity";

const leaderSchema = z.object({
  name: z.string().min(1).max(100),
  designation: z.string().min(1).max(200),
  group: z.string().min(1).max(100),
  photoKey: z.string().optional(),
  photoUrl: z.string().url().optional().or(z.literal("")),
  bio: z.string().max(1000).optional(),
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
        { name: { $regex: search, $options: "i" } },
        { designation: { $regex: search, $options: "i" } },
        { group: { $regex: search, $options: "i" } },
      ];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [leaders, total, publishedCount] = await Promise.all([
      Leader.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      Leader.countDocuments(query),
      Leader.countDocuments({ isPublished: true }),
    ]);

    return ok({
      leaders,
      total,
      published: publishedCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[admin/leaders GET] Error:", error);
    return fail("Failed to fetch leaders", 500);
  }
}

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = leaderSchema.parse(body);

    const leaderData = {
      ...validated,
      photoUrl: validated.photoUrl || undefined,
    };

    const leader = await Leader.create(leaderData);
    revalidateContent("leaders");
    revalidateContent("home");

    await logActivity({
      action: "leader_create",
      entityType: "leader",
      entityId: leader._id.toString(),
      summary: `Created leader: ${leader.name}`,
      meta: { designation: leader.designation, group: leader.group, isPublished: leader.isPublished },
    });

    return ok({ leader }, 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/leaders POST] Error:", error);
    return fail("Failed to create leader", 500);
  }
}