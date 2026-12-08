export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { Settings } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";

const settingsSchema = z.object({
  siteName: z.string().min(1).max(100),
  tagline: z.string().max(200).optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
  footerText: z.string().max(500).optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().max(50).optional(),
  address: z.string().max(300).optional(),
  socials: z.object({
    facebook: z.string().url().optional().or(z.literal("")),
    instagram: z.string().url().optional().or(z.literal("")),
    linkedin: z.string().url().optional().or(z.literal("")),
    youtube: z.string().url().optional().or(z.literal("")),
    x: z.string().url().optional().or(z.literal("")),
  }).optional(),
});

export async function GET(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const settings = await Settings.getSingleton();
    return ok({ settings });
  } catch (error) {
    console.error("[admin/settings GET] Error:", error);
    return fail("Failed to fetch settings", 500);
  }
}

export async function PATCH(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const body = await request.json();
    const validated = settingsSchema.parse(body);

    const updateData = { ...validated };
    if (validated.logoUrl === "") delete updateData.logoUrl;
    if (validated.contactEmail === "") delete updateData.contactEmail;

    if (validated.socials) {
      const socials = { ...validated.socials };
      Object.keys(socials).forEach(key => {
        if (socials[key] === "") delete socials[key];
      });
      updateData.socials = socials;
    }

    const settings = await Settings.findOneAndUpdate({}, updateData, {
      new: true,
      runValidators: true,
      upsert: true,
    });

    return ok({ settings });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/settings PATCH] Error:", error);
    return fail("Failed to update settings", 500);
  }
}