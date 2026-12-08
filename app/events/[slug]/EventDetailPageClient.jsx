"use client";

import Link from "next/link";
import Photo from "@/app/components/shared/Photo";
import SiteShell from "@/app/components/layout/SiteShell";

export default function EventDetailPageClient({ event, upcomingEvents, nav, settings }) {
  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatShortDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <SiteShell settings={settings} navItems={nav}>
      <article className="event-article">
        <header className="article-header">
          <div className="article-meta">
            <time dateTime={event.startDate}>
              {event.startDate && formatDate(event.startDate)}
              {event.endDate && event.endDate !== event.startDate && ` – ${formatDate(event.endDate)}`}
            </time>
            {event.venue && <span className="event-venue">{event.venue}</span>}
          </div>
          <h1 className="article-title">{event.title}</h1>
        </header>

        {event.coverUrl && (
          <div className="article-cover">
            <Photo src={event.coverUrl} alt={event.title} />
          </div>
        )}

        <div className="article-content" dangerouslySetInnerHTML={{ __html: event.description || "" }} />

        {event.registrationUrl && (
          <div className="register-section">
            <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className="register-btn">
              Register for this Event
            </a>
          </div>
        )}

        {upcomingEvents.length > 0 && (
          <aside className="related-events">
            <h2>Upcoming Events</h2>
            <div className="related-grid">
              {upcomingEvents
                .filter((e) => e._id.toString() !== event._id.toString())
                .slice(0, 3)
                .map((item) => (
                  <Link key={item._id} href={`/events/${item.slug}`} className="related-card">
                    {item.coverUrl && <Photo src={item.coverUrl} alt={item.title} className="related-image" />}
                    <div className="related-info">
                      <time className="related-date">
                        {item.startDate && formatShortDate(item.startDate)}
                        {item.endDate && item.endDate !== item.startDate && ` – ${formatShortDate(item.endDate)}`}
                      </time>
                      {item.venue && <span className="related-venue">{item.venue}</span>}
                      <h3 className="related-title">{item.title}</h3>
                    </div>
                  </Link>
                ))}
            </div>
            <Link href="/events" className="view-all">
              View all events
            </Link>
          </aside>
        )}

        <style jsx>{`
          .event-article {
            max-width: var(--max);
            margin: 0 auto;
            padding: 40px 24px 80px;
          }
          .article-header {
            margin-bottom: 32px;
            padding-bottom: 24px;
            border-bottom: 1px solid var(--border);
          }
          .article-meta {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-bottom: 16px;
          }
          .article-meta time {
            font-size: 16px;
            color: var(--muted-ink);
          }
          .event-venue {
            font-size: 16px;
            color: var(--muted-ink);
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .event-venue::before {
            content: "";
            width: 20px;
            height: 20px;
            background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z'/%3E%3Ccircle cx='12' cy='10' r='3'/%3E%3C/svg%3E") no-repeat center;
            background-size: contain;
          }
          .article-title {
            margin: 0;
            font-size: clamp(28px, 5vw, 42px);
            line-height: 1.2;
            font-weight: 700;
            color: var(--ink);
          }
          .article-cover {
            margin-bottom: 40px;
            border-radius: 12px;
            overflow: hidden;
          }
          .article-cover img {
            width: 100%;
            height: auto;
            display: block;
          }
          .article-content {
            line-height: 1.8;
            color: var(--ink);
            font-size: 1.05rem;
          }
          .article-content h1,
          .article-content h2,
          .article-content h3,
          .article-content h4 {
            color: var(--ink);
            margin-top: 2.5rem;
            margin-bottom: 1rem;
          }
          .article-content h1 { font-size: 2.5rem; }
          .article-content h2 { font-size: 2rem; }
          .article-content h3 { font-size: 1.5rem; }
          .article-content h4 { font-size: 1.25rem; }
          .article-content p { margin-bottom: 1.5rem; }
          .article-content ul,
          .article-content ol {
            margin-bottom: 1.5rem;
            padding-left: 2rem;
          }
          .article-content li { margin-bottom: 0.5rem; }
          .article-content blockquote {
            border-left: 4px solid var(--primary);
            padding-left: 1.5rem;
            margin: 2rem 0;
            color: var(--muted-ink);
            font-style: italic;
          }
          .article-content a { color: var(--primary); text-decoration: underline; }
          .article-content img {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            margin: 1.5rem 0;
          }
          .article-content table {
            width: 100%;
            border-collapse: collapse;
            margin: 1.5rem 0;
          }
          .article-content th,
          .article-content td {
            padding: 0.75rem;
            border: 1px solid var(--border);
            text-align: left;
          }
          .article-content th { background: var(--muted); font-weight: 600; }
          .article-content hr { border: none; border-top: 1px solid var(--border); margin: 2rem 0; }
          .register-section {
            margin: 40px 0;
            padding: 24px;
            background: var(--muted);
            border-radius: 12px;
            text-align: center;
          }
          .register-btn {
            display: inline-block;
            padding: 16px 32px;
            background: var(--primary);
            color: white;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            font-size: 16px;
            transition: opacity 0.2s;
          }
          .register-btn:hover { opacity: 0.9; }
          .related-events {
            margin-top: 60px;
            padding-top: 40px;
            border-top: 1px solid var(--border);
          }
          .related-events h2 {
            margin: 0 0 24px;
            font-size: 24px;
            font-weight: 600;
            color: var(--ink);
          }
          .related-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 16px;
          }
          .related-card {
            display: flex;
            gap: 12px;
            text-decoration: none;
            color: inherit;
            padding: 12px;
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 8px;
            transition: transform 0.2s ease, box-shadow 0.2s ease;
          }
          .related-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(0,0,0,0.08);
          }
          .related-image {
            width: 80px;
            height: 60px;
            object-fit: cover;
            border-radius: 6px;
            flex-shrink: 0;
          }
          .related-info {
            flex: 1;
            min-width: 0;
          }
          .related-date {
            display: block;
            font-size: 12px;
            color: var(--muted-ink);
            margin-bottom: 4px;
          }
          .related-venue {
            display: block;
            font-size: 12px;
            color: var(--muted-ink);
            margin-bottom: 4px;
          }
          .related-title {
            margin: 0;
            font-size: 14px;
            line-height: 1.4;
            font-weight: 600;
            color: var(--ink);
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden.
          }
          .view-all {
            display: inline-block;
            margin-top: 20px;
            color: var(--primary);
            font-weight: 600;
            text-decoration: none;
          }
          .view-all:hover { text-decoration: underline; }
          @media (max-width: 768px) {
            .event-article {
              padding: 24px 16px 60px;
            }
            .article-title {
              font-size: 28px;
            }
            .related-grid {
              grid-template-columns: 1fr;
            }
            .article-meta {
              flex-direction: column;
            }
          }
        `}</style>
      </article>
    </SiteShell>
  );
}