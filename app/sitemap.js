import { getNewsList, getEventsList, getAlbums, getVideos, getAllPages } from "@/lib/content.js";
import { Metadata } from "next";

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://4apantnagar.org";

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/news`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/events`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/videos`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  // Dynamic pages from CMS
  const [newsData, eventsData, albumsData, videosData, pagesData] = await Promise.all([
    getNewsList({ limit: 1000 }),
    getEventsList({ limit: 1000 }),
    getAlbums({ limit: 1000 }),
    getVideos({ limit: 1000 }),
    getAllPages(),
  ]);

  const newsUrls = (newsData.news || []).map((item) => ({
    url: `${baseUrl}/news/${item.slug}`,
    lastModified: new Date(item.publishedAt || item.updatedAt || item.createdAt),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const eventUrls = (eventsData.events || []).map((item) => ({
    url: `${baseUrl}/events/${item.slug}`,
    lastModified: new Date(item.updatedAt || item.createdAt),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const albumUrls = (albumsData.albums || []).map((item) => ({
    url: `${baseUrl}/gallery/${item.slug}`,
    lastModified: new Date(item.updatedAt || item.createdAt),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const videoUrls = (videosData.videos || []).map((item) => ({
    url: `${baseUrl}/videos/${item.slug}`,
    lastModified: new Date(item.updatedAt || item.createdAt),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const pageUrls = (pagesData || []).map((item) => ({
    url: `${baseUrl}/${item.slug}`,
    lastModified: new Date(item.updatedAt || item.createdAt),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticPages, ...newsUrls, ...eventUrls, ...albumUrls, ...videoUrls, ...pageUrls];
}