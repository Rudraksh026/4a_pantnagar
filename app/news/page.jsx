import { getNewsList, getNav, getSettings } from "@/lib/content.js";
import NewsPageClient from "./NewsPageClient";

export const metadata = {
  title: "Newsroom - 4A Pantnagar",
  description: "Latest updates, achievements, announcements and alumni stories from the 4A Pantnagar Alumni Association.",
};

export default async function NewsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const page = parseInt(resolvedParams.page || "1", 10);
  const limit = 12;

  const [newsData, nav, settings] = await Promise.all([
    getNewsList({ page, limit }),
    getNav(),
    getSettings(),
  ]);

  return (
    <NewsPageClient
      news={newsData.news}
      pagination={{
        page: newsData.page,
        limit: newsData.limit,
        total: newsData.total,
        totalPages: newsData.totalPages,
      }}
      nav={nav}
      settings={settings}
    />
  );
}