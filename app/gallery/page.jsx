import { getAlbums, getNav, getSettings } from "@/lib/content.js";
import GalleryPageClient from "./GalleryPageClient";

export const metadata = {
  title: "Gallery - 4A Pantnagar",
  description: "Photo albums from alumni events, reunions, and campus memories at 4A Pantnagar Alumni Association.",
};

export default async function GalleryPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const page = parseInt(resolvedParams.page || "1", 10);
  const limit = 12;

  const [albumsData, nav, settings] = await Promise.all([
    getAlbums({ page, limit }),
    getNav(),
    getSettings(),
  ]);

  return (
    <GalleryPageClient
      albums={albumsData.albums}
      pagination={{
        page: albumsData.page,
        limit: albumsData.limit,
        total: albumsData.total,
        totalPages: albumsData.totalPages,
      }}
      nav={nav}
      settings={settings}
    />
  );
}