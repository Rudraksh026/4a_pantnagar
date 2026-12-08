import { getNewsBySlug, getNewsList, getNav, getSettings, getLatestNews } from "@/lib/content.js";
import { notFound } from "next/navigation";
import NewsDetailPageClient from "./NewsDetailPageClient";

export async function generateStaticParams() {
  const news = await getNewsList({ limit: 1000 });
  return news.news.map((item) => ({ slug: item.slug }));
}

export const metadata = {
  title: "News - 4A Pantnagar",
  description: "Read the latest news from 4A Pantnagar Alumni Association.",
};

export default async function NewsDetailPage({ params }) {
  const resolvedParams = await params;
  const [news, nav, settings, latestNews] = await Promise.all([
    getNewsBySlug(resolvedParams.slug),
    getNav(),
    getSettings(),
    getLatestNews(5),
  ]);

  if (!news) {
    notFound();
  }

  return (
    <NewsDetailPageClient
      news={news}
      latestNews={latestNews}
      nav={nav}
      settings={settings}
    />
  );
}