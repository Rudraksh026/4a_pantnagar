import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db.js";
import { Banner } from "@/models/Banner.js";
import { Nav } from "@/models/Nav.js";
import { Page } from "@/models/Page.js";
import { Settings } from "@/models/Settings.js";

async function getBannersInternal() {
  await connectDB();
  return Banner.find({ isActive: true }).sort({ order: 1 }).lean();
}

async function getNavInternal() {
  await connectDB();
  return Nav.find({ isVisible: true }).sort({ order: 1 }).lean();
}

async function getSettingsInternal() {
  await connectDB();
  const settings = await Settings.getSingleton();
  return settings.toObject();
}

async function getPageBySlugInternal(slug) {
  await connectDB();
  return Page.findOne({ slug, isPublished: true }).lean();
}

async function getAllPagesInternal() {
  await connectDB();
  return Page.find({ isPublished: true }).sort({ order: 1 }).lean();
}

export const getBanners = unstable_cache(getBannersInternal, ["banners"], {
  tags: ["banners"],
  revalidate: 60,
});

export const getNav = unstable_cache(getNavInternal, ["nav"], {
  tags: ["nav"],
  revalidate: 60,
});

export const getSettings = unstable_cache(getSettingsInternal, ["settings"], {
  tags: ["settings"],
  revalidate: 60,
});

export const getPageBySlug = unstable_cache(getPageBySlugInternal, ["page-by-slug"], {
  tags: ["pages"],
  revalidate: 60,
});

export const getAllPages = unstable_cache(getAllPagesInternal, ["all-pages"], {
  tags: ["pages"],
  revalidate: 60,
});

export async function revalidateContent(tag) {
  const { revalidateTag } = await import("next/cache");
  revalidateTag(tag);
}