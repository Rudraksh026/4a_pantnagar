import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db.js";
import { Banner } from "@/models/Banner.js";
import { Nav } from "@/models/Nav.js";
import { Page } from "@/models/Page.js";
import { Settings } from "@/models/Settings.js";
import { News } from "@/models/News.js";
import { Event } from "@/models/Event.js";
import { Album } from "@/models/Album.js";
import { Video } from "@/models/Video.js";
import { Leader } from "@/models/Leader.js";
import { Resource } from "@/models/Resource.js";
import { FeaturedAlumni } from "@/models/FeaturedAlumni.js";

async function getBannersInternal() {
  await connectDB();
  return Banner.find({ isActive: true }).sort({ order: 1 }).lean();
}

async function getNavInternal() {
  await connectDB();
  const [navItems, pages] = await Promise.all([
    Nav.find({ isVisible: true }).sort({ order: 1 }).lean(),
    Page.find({ isPublished: true }).select("title slug").lean(),
  ]);
  const pageMap = new Map(pages.map((page) => [page._id.toString(), page]));

  return navItems.map((item) => ({
    ...item,
    page: item.pageId ? pageMap.get(item.pageId.toString()) || null : null,
  }));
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

// News
async function getNewsListInternal({ page = 1, limit = 12 }) {
  await connectDB();
  const skip = (page - 1) * limit;
  const [news, total] = await Promise.all([
    News.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    News.countDocuments({ isPublished: true }),
  ]);
  return { news, total, page, limit, totalPages: Math.ceil(total / limit) };
}

async function getNewsBySlugInternal(slug) {
  await connectDB();
  return News.findOne({ slug, isPublished: true }).lean();
}

async function getLatestNewsInternal(n = 3) {
  await connectDB();
  return News.find({ isPublished: true })
    .sort({ publishedAt: -1 })
    .limit(n)
    .lean();
}

// Events
async function getEventsListInternal({ scope = "upcoming", page = 1, limit = 12 }) {
  await connectDB();
  const now = new Date();
  const skip = (page - 1) * limit;

  let query = { isPublished: true };
  if (scope === "upcoming") {
    query.$or = [
      { endDate: { $gte: now } },
      { endDate: null, startDate: { $gte: now } },
    ];
  } else if (scope === "past") {
    query.$or = [
      { endDate: { $lt: now } },
      { endDate: null, startDate: { $lt: now } },
    ];
  }

  const sort = scope === "upcoming" ? { startDate: 1 } : { startDate: -1 };

  const [events, total] = await Promise.all([
    Event.find(query).sort(sort).skip(skip).limit(limit).lean(),
    Event.countDocuments(query),
  ]);
  return { events, total, page, limit, totalPages: Math.ceil(total / limit) };
}

async function getEventBySlugInternal(slug) {
  await connectDB();
  return Event.findOne({ slug, isPublished: true }).lean();
}

async function getUpcomingEventsInternal(n = 3) {
  await connectDB();
  const now = new Date();
  return Event.find({
    isPublished: true,
    $or: [
      { endDate: { $gte: now } },
      { endDate: null, startDate: { $gte: now } },
    ],
  })
    .sort({ startDate: 1 })
    .limit(n)
    .lean();
}

// Gallery (Albums)
async function getAlbumsInternal({ page = 1, limit = 12 }) {
  await connectDB();
  const skip = (page - 1) * limit;
  const [albums, total] = await Promise.all([
    Album.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Album.countDocuments({ isPublished: true }),
  ]);
  return { albums, total, page, limit, totalPages: Math.ceil(total / limit) };
}

async function getAlbumBySlugInternal(slug) {
  await connectDB();
  return Album.findOne({ slug, isPublished: true }).lean();
}

// Videos
async function getVideosInternal({ page = 1, limit = 12 }) {
  await connectDB();
  const skip = (page - 1) * limit;
  const [videos, total] = await Promise.all([
    Video.find({ isPublished: true })
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Video.countDocuments({ isPublished: true }),
  ]);
  return { videos, total, page, limit, totalPages: Math.ceil(total / limit) };
}

async function getVideoBySlugInternal(slug) {
  await connectDB();
  return Video.findOne({ slug, isPublished: true }).lean();
}

async function getVideoByIdInternal(id) {
  await connectDB();
  // Try to find by _id first, then by slug (fallback)
  let video = await Video.findOne({ _id: id, isPublished: true }).lean();
  if (!video) {
    video = await Video.findOne({ slug: id, isPublished: true }).lean();
  }
  return video;
}

// Leaders
async function getLeadersInternal() {
  await connectDB();
  return Leader.find({ isPublished: true }).sort({ group: 1, order: 1 }).lean();
}

async function getLeadersByGroupInternal(group) {
  await connectDB();
  return Leader.find({ isPublished: true, group }).sort({ order: 1 }).lean();
}

// Resources
async function getResourcesInternal() {
  await connectDB();
  return Resource.find({ isPublished: true }).sort({ category: 1, order: 1 }).lean();
}

async function getResourcesByCategoryInternal(category) {
  await connectDB();
  return Resource.find({ isPublished: true, category }).sort({ order: 1 }).lean();
}

// Featured Alumni
async function getFeaturedAlumniInternal() {
  await connectDB();
  return FeaturedAlumni.find({ isPublished: true }).sort({ order: 1 }).lean();
}

export const getBanners = unstable_cache(getBannersInternal, ["banners"], {
  tags: ["banners"],
  revalidate: 60,
});

export const getNav = unstable_cache(getNavInternal, ["nav"], {
  tags: ["nav", "pages"],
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

// News exports
export const getNewsList = unstable_cache(getNewsListInternal, ["news-list"], {
  tags: ["news"],
  revalidate: 60,
});

export const getNewsBySlug = unstable_cache(getNewsBySlugInternal, ["news-by-slug"], {
  tags: ["news"],
  revalidate: 60,
});

export const getLatestNews = unstable_cache(getLatestNewsInternal, ["latest-news"], {
  tags: ["news"],
  revalidate: 60,
});

// Events exports
export const getEventsList = unstable_cache(getEventsListInternal, ["events-list"], {
  tags: ["events"],
  revalidate: 60,
});

export const getEventBySlug = unstable_cache(getEventBySlugInternal, ["event-by-slug"], {
  tags: ["events"],
  revalidate: 60,
});

export const getUpcomingEvents = unstable_cache(getUpcomingEventsInternal, ["upcoming-events"], {
  tags: ["events"],
  revalidate: 60,
});

// Gallery exports
export const getAlbums = unstable_cache(getAlbumsInternal, ["albums-list"], {
  tags: ["gallery"],
  revalidate: 60,
});

export const getAlbumBySlug = unstable_cache(getAlbumBySlugInternal, ["album-by-slug"], {
  tags: ["gallery"],
  revalidate: 60,
});

// Videos exports
export const getVideos = unstable_cache(getVideosInternal, ["videos-list"], {
  tags: ["videos"],
  revalidate: 60,
});

export const getVideoBySlug = unstable_cache(getVideoBySlugInternal, ["video-by-slug"], {
  tags: ["videos"],
  revalidate: 60,
});

export const getVideoById = unstable_cache(getVideoByIdInternal, ["video-by-id"], {
  tags: ["videos"],
  revalidate: 60,
});

// Leaders exports
export const getLeaders = unstable_cache(getLeadersInternal, ["leaders"], {
  tags: ["leaders"],
  revalidate: 60,
});

export const getLeadersByGroup = unstable_cache(getLeadersByGroupInternal, ["leaders-by-group"], {
  tags: ["leaders"],
  revalidate: 60,
});

// Resources exports
export const getResources = unstable_cache(getResourcesInternal, ["resources"], {
  tags: ["resources"],
  revalidate: 60,
});

export const getResourcesByCategory = unstable_cache(getResourcesByCategoryInternal, ["resources-by-category"], {
  tags: ["resources"],
  revalidate: 60,
});

// Featured Alumni exports
export const getFeaturedAlumni = unstable_cache(getFeaturedAlumniInternal, ["featured-alumni"], {
  tags: ["featuredAlumni"],
  revalidate: 60,
});

export async function revalidateContent(tag) {
  const { revalidateTag } = await import("next/cache");
  revalidateTag(tag);
}