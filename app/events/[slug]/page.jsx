import { getEventBySlug, getEventsList, getNav, getSettings, getUpcomingEvents } from "@/lib/content.js";
import { notFound } from "next/navigation";
import EventDetailPageClient from "./EventDetailPageClient";

export async function generateStaticParams() {
  const events = await getEventsList({ limit: 1000 });
  return events.events.map((item) => ({ slug: item.slug }));
}

export const metadata = {
  title: "Event - 4A Pantnagar",
  description: "Event details from 4A Pantnagar Alumni Association.",
};

export default async function EventDetailPage({ params }) {
  const resolvedParams = await params;
  const [event, nav, settings, upcomingEvents] = await Promise.all([
    getEventBySlug(resolvedParams.slug),
    getNav(),
    getSettings(),
    getUpcomingEvents(5),
  ]);

  if (!event) {
    notFound();
  }

  return (
    <EventDetailPageClient
      event={event}
      upcomingEvents={upcomingEvents}
      nav={nav}
      settings={settings}
    />
  );
}