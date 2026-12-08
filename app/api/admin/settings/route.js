import { connectDB } from "@/lib/db.js";
import { Settings } from "@/models/Settings.js";
import { getSession } from "@/lib/auth.js";
import { z } from "zod";
import { revalidateContent } from "@/lib/content.js";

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
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const settings = await Settings.getSingleton().lean();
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
    const settings = await Settings.getSingleton();

    Object.assign(settings, parsed.data);
    await settings.save();

    await revalidateContent("settings");

    return Response.json(settings);
  } catch (error) {
    console.error("PUT /api/admin/settings error:", error);
    return Response.json({ error: "Failed to update settings" }, { status: 500 });
  }
}