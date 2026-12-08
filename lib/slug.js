import { connectDB } from "@/lib/db.js";
import { News } from "@/models/News.js";
import { Event } from "@/models/Event.js";
import { Album } from "@/models/Album.js";
import { Video } from "@/models/Video.js";

function baseSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function ensureUniqueSlug(Model, slug, excludeId = null) {
  await connectDB();
  let candidate = slug;
  let counter = 1;
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Model.findOne(query).select("_id").lean();
    if (!existing) return candidate;
    counter++;
    candidate = `${slug}-${counter}`;
  }
}

export async function generateNewsSlug(title, excludeId = null) {
  const slug = baseSlug(title);
  return ensureUniqueSlug(News, slug, excludeId);
}

export async function generateEventSlug(title, excludeId = null) {
  const slug = baseSlug(title);
  return ensureUniqueSlug(Event, slug, excludeId);
}

export async function generateAlbumSlug(title, excludeId = null) {
  const slug = baseSlug(title);
  return ensureUniqueSlug(Album, slug, excludeId);
}

export async function generateVideoSlug(title, excludeId = null) {
  const slug = baseSlug(title);
  return ensureUniqueSlug(Video, slug, excludeId);
}

export { baseSlug };