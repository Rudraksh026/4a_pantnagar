import { connectDB } from "@/lib/db.js";
import { Nav } from "@/models/Nav.js";
import { Page } from "@/models/Page.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";
import { isValidObjectId } from "mongoose";
import { logActivity } from "@/lib/activity.js";

const navSchema = z.object({
  label: z.string().min(1, "Label is required").max(50),
  type: z.enum(["page", "external", "anchor"]),
  pageId: z.string().optional(),
  url: z.string().optional(),
  parentId: z.string().nullable().optional(),
  order: z.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
  openInNewTab: z.boolean().default(false),
}).refine(
  (data) => {
    if (data.type === "page") return !!data.pageId;
    if (data.type === "external") return !!data.url;
    if (data.type === "anchor") return !!data.url;
    return true;
  },
  { message: "Page ID required for page type, URL required for external/anchor types", path: ["type"] }
);

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const navItems = await Nav.find().sort({ order: 1 }).lean();
    const pages = await Page.find({ isPublished: true }).select("title slug").lean();
    const pageMap = new Map(pages.map((p) => [p._id.toString(), p]));

    const itemsWithPages = navItems.map((item) => ({
      ...item,
      page: item.pageId ? pageMap.get(item.pageId.toString()) : null,
    }));

    return Response.json(itemsWithPages);
  } catch (error) {
    console.error("GET /api/admin/navigation error:", error);
    return Response.json({ error: "Failed to fetch navigation" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = navSchema.safeParse(body);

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

    // Validate parentId if provided
    if (parsed.data.parentId && !isValidObjectId(parsed.data.parentId)) {
      return Response.json({ error: "Invalid parent ID" }, { status: 400 });
    }

    await connectDB();
    const nav = await Nav.create(parsed.data);

    await revalidateContent("nav");

    // Log activity
    await logActivity({
      action: "nav_create",
      entityType: "navigation",
      entityId: nav._id.toString(),
      summary: `Created navigation item: ${nav.label}`,
      meta: { type: nav.type, order: nav.order, isVisible: nav.isVisible },
    });

    return Response.json(nav, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/navigation error:", error);
    return Response.json({ error: "Failed to create navigation item" }, { status: 500 });
  }
}