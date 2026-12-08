import { getAlbumBySlug, getNav, getSettings, getAlbums } from "@/lib/content.js";
import { notFound } from "next/navigation";
import GalleryDetailPageClient from "./GalleryDetailPageClient";

export async function generateStaticParams() {
  const albums = await getAlbums({ limit: 1000 });
  return albums.albums.map((item) => ({ slug: item.slug }));
}

export const metadata = {
  title: "Gallery - 4A Pantnagar",
  description: "View photo album from 4A Pantnagar Alumni Association.",
};

export default async function GalleryDetailPage({ params }) {
  const resolvedParams = await params;
  const [album, nav, settings] = await Promise.all([
    getAlbumBySlug(resolvedParams.slug),
    getNav(),
    getSettings(),
  ]);

  if (!album) {
    notFound();
  }

  return (
    <GalleryDetailPageClient
      album={album}
      nav={nav}
      settings={settings}
    />
  );
}