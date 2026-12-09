import { connectDB } from "@/lib/db.js";
import { Settings } from "@/models/Settings.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";
import { logActivity } from "@/lib/activity.js";

const universitySchema = z.object({
  name: z.string().min(1, "University name is required").max(150),
  tagline: z.string().max(300).optional(),
  logoKey: z.string().optional(),
  logoUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  websiteUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  description: z.string().max(1000).optional(),
  imageKey: z.string().optional(),
  imageUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
});

const settingsSchema = z.object({
  siteName: z.string().min(1, "Site name is required").max(100),
  tagline: z.string().max(200).optional(),
  logoUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  footerText: z.string().max(500).optional(),
  contactEmail: z.string().email("Invalid email").optional().or(z.literal("")),
  contactPhone: z.string().max(50).optional(),
  address: z.string().max(300).optional(),
  socials: z
    .object({
      facebook: z.string().url("Invalid URL").optional().or(z.literal("")),
      instagram: z.string().url("Invalid URL").optional().or(z.literal("")),
      linkedin: z.string().url("Invalid URL").optional().or(z.literal("")),
      youtube: z.string().url("Invalid URL").optional().or(z.literal("")),
      x: z.string().url("Invalid URL").optional().or(z.literal("")),
    })
    .optional(),
  university: universitySchema.optional(),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const settings = await Settings.getSingleton({ lean: true });
    return Response.json(settings);
  } catch (error) {
    console.error("GET /api/admin/settings error:", error);
    return Response.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    // Get non-lean document for saving
    const settings = await Settings.getSingleton({ lean: false });

    // Handle university object properly
    if (parsed.data.university) {
      settings.university = {
        ...settings.university.toObject(),
        ...parsed.data.university,
      };
      // Remove empty strings for URL fields
      if (settings.university.logoUrl === "") settings.university.logoUrl = undefined;
      if (settings.university.websiteUrl === "") settings.university.websiteUrl = undefined;
      if (settings.university.imageUrl === "") settings.university.imageUrl = undefined;
    }

    // Handle other fields
    const { university, ...otherFields } = parsed.data;
    Object.assign(settings, otherFields);

    // Handle empty strings for URL fields
    if (settings.logoUrl === "") settings.logoUrl = undefined;

    await settings.save();

    await revalidateContent("settings");
    await revalidateContent("home");

    // Log activity
    await logActivity({
      action: "settings_update",
      entityType: "settings",
      entityId: settings._id.toString(),
      summary: `Updated site settings`,
      meta: { siteName: settings.siteName },
    });

    return Response.json(settings);
  } catch (error) {
    console.error("PUT /api/admin/settings error:", error);
    return Response.json({ error: "Failed to update settings" }, { status: 500 });
  }
}