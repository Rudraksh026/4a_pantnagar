import { getVideoBySlug, getNav, getSettings, getVideos } from "@/lib/content.js";
import { notFound } from "next/navigation";
import VideoDetailPageClient from "./VideoDetailPageClient";

export async function generateStaticParams() {
  const videos = await getVideos({ limit: 1000 });
  return videos.videos.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const video = await getVideoBySlug(resolvedParams.slug);
  if (!video) {
    return { title: "Video Not Found - 4A Pantnagar" };
  }
  return {
    title: `${video.title} - 4A Pantnagar`,
    description: video.description || `Watch ${video.title} from 4A Pantnagar Alumni Association.`,
    openGraph: {
      title: video.title,
      description: video.description || `Watch ${video.title} from 4A Pantnagar Alumni Association.`,
      type: "video.other",
    },
  };
}

export default async function VideoDetailPage({ params }) {
  const resolvedParams = await params;
  const [video, nav, settings, allVideos] = await Promise.all([
    getVideoBySlug(resolvedParams.slug),
    getNav(),
    getSettings(),
    getVideos({ limit: 10 }),
  ]);

  if (!video) {
    notFound();
  }

  return (
    <VideoDetailPageClient
      video={video}
      allVideos={allVideos.videos}
      nav={nav}
      settings={settings}
    />
  );
}