export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Resource } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { deleteObject } from "@/lib/r2";
import { logActivity } from "@/lib/activity";

const updateResourceSchema = z.object({
  title: z.string().min(1).max(150).optional(),
  description: z.string().min(1).max(500).optional(),
  imageKey: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  link: z.string().max(500).optional(),
  category: z.string().min(1).max(100).optional(),
  order: z.number().int().optional(),
  isPublished: z.boolean().optional(),
});

export async function GET(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const resource = await Resource.findById(id).lean();

    if (!resource) {
      return fail("Resource not found", 404);
    }

    return ok({ resource });
  } catch (error) {
    console.error("[admin/resources/[id] GET] Error:", error);
    return fail("Failed to fetch resource", 500);
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateResourceSchema.parse(body);

    const updateData = { ...validated };
    if (validated.imageUrl === "") delete updateData.imageUrl;

    if (validated.imageKey && validated.imageKey !== "") {
      const current = await Resource.findById(id).select("imageKey").lean();
      if (current && current.imageKey && current.imageKey !== validated.imageKey) {
        await deleteObject(current.imageKey).catch((err) => console.error("R2 delete error:", err));
      }
    }

    const resource = await Resource.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!resource) {
      return fail("Resource not found", 404);
    }

    revalidateContent("resources");
    revalidateContent("home");

    await logActivity({
      action: "resource_update",
      entityType: "resource",
      entityId: resource._id.toString(),
      summary: `Updated resource: ${resource.title}`,
      meta: { category: resource.category, isPublished: resource.isPublished },
    });

    return ok({ resource });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/resources/[id] PATCH] Error:", error);
    return fail("Failed to update resource", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const resource = await Resource.findByIdAndDelete(id);

    if (!resource) {
      return fail("Resource not found", 404);
    }

    if (resource.imageKey) {
      await deleteObject(resource.imageKey).catch((err) => console.error("R2 delete error:", err));
    }

    revalidateContent("resources");
    revalidateContent("home");

    await logActivity({
      action: "resource_delete",
      entityType: "resource",
      entityId: id,
      summary: `Deleted resource: ${resource.title}`,
      meta: { category: resource.category },
    });

    return ok({ message: "Resource deleted successfully" });
  } catch (error) {
    console.error("[admin/resources/[id] DELETE] Error:", error);
    return fail("Failed to delete resource", 500);
  }
}