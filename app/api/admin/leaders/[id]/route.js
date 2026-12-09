export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Leader } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";
import { deleteObject } from "@/lib/r2";
import { logActivity } from "@/lib/activity";

const updateLeaderSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  designation: z.string().min(1).max(200).optional(),
  group: z.string().min(1).max(100).optional(),
  photoKey: z.string().optional(),
  photoUrl: z.string().url().optional().or(z.literal("")),
  bio: z.string().max(1000).optional(),
  order: z.number().int().optional(),
  isPublished: z.boolean().optional(),
});

export async function GET(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const leader = await Leader.findById(id).lean();

    if (!leader) {
      return fail("Leader not found", 404);
    }

    return ok({ leader });
  } catch (error) {
    console.error("[admin/leaders/[id] GET] Error:", error);
    return fail("Failed to fetch leader", 500);
  }
}

export async function PATCH(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();
    const validated = updateLeaderSchema.parse(body);

    const updateData = { ...validated };
    if (validated.photoUrl === "") delete updateData.photoUrl;

    if (validated.photoKey && validated.photoKey !== "") {
      const current = await Leader.findById(id).select("photoKey").lean();
      if (current && current.photoKey && current.photoKey !== validated.photoKey) {
        await deleteObject(current.photoKey).catch((err) => console.error("R2 delete error:", err));
      }
    }

    const leader = await Leader.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!leader) {
      return fail("Leader not found", 404);
    }

    revalidateContent("leaders");
    revalidateContent("home");

    await logActivity({
      action: "leader_update",
      entityType: "leader",
      entityId: leader._id.toString(),
      summary: `Updated leader: ${leader.name}`,
      meta: { designation: leader.designation, group: leader.group, isPublished: leader.isPublished },
    });

    return ok({ leader });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/leaders/[id] PATCH] Error:", error);
    return fail("Failed to update leader", 500);
  }
}

export async function DELETE(request, { params }) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { id } = await params;
    const leader = await Leader.findByIdAndDelete(id);

    if (!leader) {
      return fail("Leader not found", 404);
    }

    if (leader.photoKey) {
      await deleteObject(leader.photoKey).catch((err) => console.error("R2 delete error:", err));
    }

    revalidateContent("leaders");
    revalidateContent("home");

    await logActivity({
      action: "leader_delete",
      entityType: "leader",
      entityId: id,
      summary: `Deleted leader: ${leader.name}`,
      meta: { designation: leader.designation, group: leader.group },
    });

    return ok({ message: "Leader deleted successfully" });
  } catch (error) {
    console.error("[admin/leaders/[id] DELETE] Error:", error);
    return fail("Failed to delete leader", 500);
  }
}