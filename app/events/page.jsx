import { getEventsList, getNav, getSettings } from "@/lib/content.js";
import EventsPageClient from "./EventsPageClient";

export const metadata = {
  title: "Events - 4A Pantnagar",
  description: "Upcoming reunions, meets, conferences and alumni gatherings from the 4A Pantnagar Alumni Association.",
};

export default async function EventsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const page = parseInt(resolvedParams.page || "1", 10);
  const scope = resolvedParams.scope || "upcoming";
  const limit = 12;

  const [eventsData, nav, settings] = await Promise.all([
    getEventsList({ scope, page, limit }),
    getNav(),
    getSettings(),
  ]);

  return (
    <EventsPageClient
      events={eventsData.events}
      pagination={{
        page: eventsData.page,
        limit: eventsData.limit,
        total: eventsData.total,
        totalPages: eventsData.totalPages,
      }}
      scope={scope}
      nav={nav}
      settings={settings}
    />
  );
}