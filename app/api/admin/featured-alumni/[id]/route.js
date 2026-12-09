export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { FeaturedAlumni } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { deleteObject } from "@/lib/r2";
import { logActivity } from "@/lib/activity";

const updateFeaturedAlumniSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  batch: z.string().min(1).max(50).optional(),
  branch: z.string().min(1).max(100).optional(),
  currentRole: z.string().min(1).max(200).optional(),
  company: z.string().min(1).max(200).optional(),
  photoKey: z.string().optional(),
  photoUrl: z.string().url().optional().or(z.literal("")),
  testimonial: z.string().max(1000).optional(),
  linkedinUrl: z.string().max(500).optional(),
  order: z.number().int().optional(),
  isPublished: z.boolean().optional(),
});

export async function GET(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const alumni = await FeaturedAlumni.findById(id).lean();

    if (!alumni) {
      return fail("Featured alumni not found", 404);
    }

    return ok({ featuredAlumni: alumni });
  } catch (error) {
    console.error("[admin/featured-alumni/[id] GET] Error:", error);
    return fail("Failed to fetch featured alumni", 500);
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateFeaturedAlumniSchema.parse(body);

    const updateData = { ...validated };
    if (validated.photoUrl === "") delete updateData.photoUrl;
    if (validated.linkedinUrl === "") delete updateData.linkedinUrl;

    if (validated.photoKey && validated.photoKey !== "") {
      const current = await FeaturedAlumni.findById(id).select("photoKey").lean();
      if (current && current.photoKey && current.photoKey !== validated.photoKey) {
        await deleteObject(current.photoKey).catch((err) => console.error("R2 delete error:", err));
      }
    }

    const alumni = await FeaturedAlumni.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!alumni) {
      return fail("Featured alumni not found", 404);
    }

    revalidateContent("featuredAlumni");
    revalidateContent("home");

    await logActivity({
      action: "featured_alumni_update",
      entityType: "featuredAlumni",
      entityId: alumni._id.toString(),
      summary: `Updated featured alumni: ${alumni.name}`,
      meta: { batch: alumni.batch, branch: alumni.branch, isPublished: alumni.isPublished },
    });

    return ok({ featuredAlumni: alumni });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/featured-alumni/[id] PATCH] Error:", error);
    return fail("Failed to update featured alumni", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const alumni = await FeaturedAlumni.findByIdAndDelete(id);

    if (!alumni) {
      return fail("Featured alumni not found", 404);
    }

    if (alumni.photoKey) {
      await deleteObject(alumni.photoKey).catch((err) => console.error("R2 delete error:", err));
    }

    revalidateContent("featuredAlumni");
    revalidateContent("home");

    await logActivity({
      action: "featured_alumni_delete",
      entityType: "featuredAlumni",
      entityId: id,
      summary: `Deleted featured alumni: ${alumni.name}`,
      meta: { batch: alumni.batch, branch: alumni.branch },
    });

    return ok({ message: "Featured alumni deleted successfully" });
  } catch (error) {
    console.error("[admin/featured-alumni/[id] DELETE] Error:", error);
    return fail("Failed to delete featured alumni", 500);
  }
}