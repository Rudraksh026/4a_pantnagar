import { getSettings } from "@/lib/content.js";
import { getNewsList } from "@/lib/content.js";
import { getEventsList } from "@/lib/content.js";
import { getAlbums } from "@/lib/content.js";
import { getVideos } from "@/lib/content.js";
import { getAllPages } from "@/lib/content.js";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://4apantnagar.org";

export default async function sitemap() {
  const [settings, newsResult, eventsResult, albumsResult, videosResult, pagesResult] = await Promise.all([
    getSettings(),
    getNewsList({ limit: 1000 }),
    getEventsList({ limit: 1000 }),
    getAlbums({ limit: 1000 }),
    getVideos({ limit: 1000 }),
    getAllPages(),
  ]);

  const staticRoutes = [
    "",
    "/about",
    "/events",
    "/news",
    "/gallery",
    "/resources",
    "/alumni",
    "/contact",
    "/register",
    "/login",
    "/dashboard",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));

  const newsUrls = newsResult.news.map((article) => ({
    url: `${BASE_URL}/news/${article.slug}`,
    lastModified: new Date(article.updatedAt || article.publishedAt || article.createdAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const eventUrls = eventsResult.events.map((event) => ({
    url: `${BASE_URL}/events/${event.slug}`,
    lastModified: new Date(event.updatedAt || event.createdAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const albumUrls = albumsResult.albums.map((album) => ({
    url: `${BASE_URL}/gallery/${album.slug}`,
    lastModified: new Date(album.updatedAt || album.createdAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const videoUrls = videosResult.videos.map((video) => ({
    url: `${BASE_URL}/videos/${video.slug}`,
    lastModified: new Date(video.updatedAt || video.createdAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const pageUrls = pagesResult.map((page) => ({
    url: `${BASE_URL}${page.slug === "home" ? "" : `/${page.slug}`}`,
    lastModified: new Date(page.updatedAt || page.createdAt),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...newsUrls, ...eventUrls, ...albumUrls, ...videoUrls, ...pageUrls];
}