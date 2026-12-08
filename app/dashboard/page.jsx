import { getLatestNews, getUpcomingEvents } from "@/lib/content.js";
import DashboardOverviewClient from "./DashboardOverviewClient";

export default async function DashboardOverview() {
  const [latestNews, upcomingEvents] = await Promise.all([
    getLatestNews(3),
    getUpcomingEvents(3),
  ]);

  return (
    <DashboardOverviewClient
      latestNews={latestNews}
      upcomingEvents={upcomingEvents}
    />
  );
}