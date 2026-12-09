import { connectDB } from "@/lib/db.js";
import { Nav } from "@/models/Nav.js";
import { Page } from "@/models/Page.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";
import { isValidObjectId } from "mongoose";
import { logActivity } from "@/lib/activity.js";

const navUpdateSchema = z.object({
  label: z.string().min(1, "Label is required").max(50).optional(),
  type: z.enum(["page", "external", "anchor"]).optional(),
  pageId: z.string().optional(),
  url: z.string().optional(),
  parentId: z.string().nullable().optional(),
  order: z.number().int().min(0).optional(),
  isVisible: z.boolean().optional(),
  openInNewTab: z.boolean().optional(),
}).refine(
  (data) => {
    if (data.type === "page") return !!data.pageId;
    if (data.type === "external") return !!data.url;
    if (data.type === "anchor") return !!data.url;
    return true;
  },
  { message: "Page ID required for page type, URL required for external/anchor types", path: ["type"] }
);

export async function GET(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return Response.json({ error: "Invalid navigation ID" }, { status: 400 });
    }

    await connectDB();
    const nav = await Nav.findById(id).lean();
    if (!nav) {
      return Response.json({ error: "Navigation item not found" }, { status: 404 });
    }

    return Response.json(nav);
  } catch (error) {
    console.error("GET /api/admin/navigation/[id] error:", error);
    return Response.json({ error: "Failed to fetch navigation item" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return Response.json({ error: "Invalid navigation ID" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = navUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Validate pageId if type is page
    if (parsed.data.type === "page" && parsed.data.pageId) {
      if (!isValidObjectId(parsed.data.pageId)) {
        return Response.json({ error: "Invalid page ID" }, { status: 400 });
      }
      await connectDB();
      const page = await Page.findById(parsed.data.pageId);
      if (!page) {
        return Response.json({ error: "Page not found" }, { status: 404 });
      }
    }

    // Validate parentId if provided (and not self-referencing)
    if (parsed.data.parentId) {
      if (!isValidObjectId(parsed.data.parentId)) {
        return Response.json({ error: "Invalid parent ID" }, { status: 400 });
      }
      if (parsed.data.parentId === id) {
        return Response.json({ error: "Cannot set parent to self" }, { status: 400 });
      }
    }

    await connectDB();
    const existing = await Nav.findById(id);
    if (!existing) {
      return Response.json({ error: "Navigation item not found" }, { status: 404 });
    }

    Object.assign(existing, parsed.data);
    await existing.save();

    await revalidateContent("nav");

    // Log activity
    await logActivity({
      action: "nav_update",
      entityType: "navigation",
      entityId: existing._id.toString(),
      summary: `Updated navigation item: ${existing.label}`,
      meta: { type: existing.type, order: existing.order, isVisible: existing.isVisible },
    });

    return Response.json(existing);
  } catch (error) {
    console.error("PATCH /api/admin/navigation/[id] error:", error);
    return Response.json({ error: "Failed to update navigation item" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return Response.json({ error: "Invalid navigation ID" }, { status: 400 });
    }

    await connectDB();

    // Check for children
    const children = await Nav.find({ parentId: id });
    if (children.length > 0) {
      return Response.json({ error: "Cannot delete item with children. Delete children first." }, { status: 400 });
    }

    const nav = await Nav.findByIdAndDelete(id);
    if (!nav) {
      return Response.json({ error: "Navigation item not found" }, { status: 404 });
    }

    await revalidateContent("nav");

    // Log activity
    await logActivity({
      action: "nav_delete",
      entityType: "navigation",
      entityId: id,
      summary: `Deleted navigation item: ${nav.label}`,
      meta: { type: nav.type },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/navigation/[id] error:", error);
    return Response.json({ error: "Failed to delete navigation item" }, { status: 500 });
  }
}