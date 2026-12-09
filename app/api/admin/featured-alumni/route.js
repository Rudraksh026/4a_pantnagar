export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { FeaturedAlumni } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { logActivity } from "@/lib/activity";

const featuredAlumniSchema = z.object({
  name: z.string().min(1).max(100),
  batch: z.string().min(1).max(50),
  branch: z.string().min(1).max(100),
  currentRole: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  photoKey: z.string().optional(),
  photoUrl: z.string().url().optional().or(z.literal("")),
  testimonial: z.string().max(1000).optional(),
  linkedinUrl: z.string().max(500).optional(),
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
        { batch: { $regex: search, $options: "i" } },
        { branch: { $regex: search, $options: "i" } },
        { currentRole: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
      ];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [featuredAlumni, total, publishedCount] = await Promise.all([
      FeaturedAlumni.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      FeaturedAlumni.countDocuments(query),
      FeaturedAlumni.countDocuments({ isPublished: true }),
    ]);

    return ok({
      featuredAlumni,
      total,
      published: publishedCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[admin/featured-alumni GET] Error:", error);
    return fail("Failed to fetch featured alumni", 500);
  }
}

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = featuredAlumniSchema.parse(body);

    const alumniData = {
      ...validated,
      photoUrl: validated.photoUrl || undefined,
      linkedinUrl: validated.linkedinUrl || undefined,
    };

    const alumni = await FeaturedAlumni.create(alumniData);
    revalidateContent("featuredAlumni");
    revalidateContent("home");

    await logActivity({
      action: "featured_alumni_create",
      entityType: "featuredAlumni",
      entityId: alumni._id.toString(),
      summary: `Created featured alumni: ${alumni.name}`,
      meta: { batch: alumni.batch, branch: alumni.branch, isPublished: alumni.isPublished },
    });

    return ok({ featuredAlumni: alumni }, 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/featured-alumni POST] Error:", error);
    return fail("Failed to create featured alumni", 500);
  }
}