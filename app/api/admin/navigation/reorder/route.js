import { connectDB } from "@/lib/db.js";
import { Nav } from "@/models/Nav.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";

const reorderSchema = z.array(
  z.object({
    id: z.string(),
    order: z.number().int().min(0),
    parentId: z.string().nullable().optional(),
  })
);

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = reorderSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();

    const bulkOps = parsed.data.map(({ id, order, parentId }) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order, parentId: parentId || null } },
      },
    }));

    await Nav.bulkWrite(bulkOps);

    await revalidateContent("nav");

    return Response.json({ success: true });
  } catch (error) {
    console.error("POST /api/admin/navigation/reorder error:", error);
    return Response.json({ error: "Failed to reorder navigation" }, { status: 500 });
  }
}