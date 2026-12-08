import { getVideos, getNav, getSettings } from "@/lib/content.js";
import VideosPageClient from "./VideosPageClient";

export const metadata = {
  title: "Videos - 4A Pantnagar",
  description: "Video content from alumni events, talks, and presentations at 4A Pantnagar Alumni Association.",
};

export default async function VideosPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const page = parseInt(resolvedParams.page || "1", 10);
  const limit = 12;

  const [videosData, nav, settings] = await Promise.all([
    getVideos({ page, limit }),
    getNav(),
    getSettings(),
  ]);

  return (
    <VideosPageClient
      videos={videosData.videos}
      pagination={{
        page: videosData.page,
        limit: videosData.limit,
        total: videosData.total,
        totalPages: videosData.totalPages,
      }}
      nav={nav}
      settings={settings}
    />
  );
}