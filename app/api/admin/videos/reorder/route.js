export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Video } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";
import { revalidateContent } from "@/lib/content";

const reorderSchema = z.object({
  videoIds: z.array(z.string()).min(1),
});

export async function POST(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = reorderSchema.parse(body);

    const bulkOps = validated.videoIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));

    await Video.bulkWrite(bulkOps);
    revalidateContent("videos");
    return ok({ message: "Videos reordered successfully" });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/videos/reorder POST] Error:", error);
    return fail("Failed to reorder videos", 500);
  }
}