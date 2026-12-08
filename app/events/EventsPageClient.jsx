"use client";

import { useState } from "react";
import Link from "next/link";
import Photo from "@/app/components/shared/Photo";
import SiteShell from "@/app/components/layout/SiteShell";

export default function EventsPageClient({ events, pagination, scope, nav, settings }) {
  const [activeEvent, setActiveEvent] = useState(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatFullDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <SiteShell settings={settings} navItems={nav}>
      <section className="events-hero">
        <div className="wrap">
          <h1>Events</h1>
          <p className="sub">Upcoming reunions, meets, conferences and alumni gatherings.</p>
          <div className="scope-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={scope === "upcoming"}
              onClick={() => window.location.href = "/events?scope=upcoming"}
              className={scope === "upcoming" ? "active" : ""}
            >
              Upcoming
            </button>
            <button
              role="tab"
              aria-selected={scope === "past"}
              onClick={() => window.location.href = "/events?scope=past"}
              className={scope === "past" ? "active" : ""}
            >
              Past Events
            </button>
          </div>
        </div>
      </section>

      <section className="events-grid-section">
        <div className="wrap">
          {events.length === 0 ? (
            <div className="empty-state">
              <p>{scope === "upcoming" ? "No upcoming events at the moment." : "No past events found."}</p>
            </div>
          ) : (
            <div className="events-grid" role="list">
              {events.map((event) => (
                <article key={event._id} role="listitem" className="event-card" onClick={() => setActiveEvent(event)}>
                  <div className="event-image">
                    {event.coverUrl && <Photo src={event.coverUrl} alt={event.title} />}
                  </div>
                  <div className="event-content">
                    <div className="event-meta">
                      <time className="event-date">
                        {event.startDate && formatDate(event.startDate)}
                        {event.endDate && event.endDate !== event.startDate && ` – ${formatDate(event.endDate)}`}
                      </time>
                      {event.venue && <span className="event-venue">{event.venue}</span>}
                    </div>
                    <h2 className="event-title">{event.title}</h2>
                    {event.description && <p className="event-description">{event.description}</p>}
                    <Link href={`/events/${event.slug}`} className="view-details" onClick={(e) => e.stopPropagation()}>
                      View Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              {pagination.page > 1 && (
                <Link
                  href={`/events?scope=${scope}&page=${pagination.page - 1}`}
                  className="page-link"
                >
                  Previous
                </Link>
              )}
              <span className="page-info">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              {pagination.page < pagination.totalPages && (
                <Link
                  href={`/events?scope=${scope}&page=${pagination.page + 1}`}
                  className="page-link"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      {activeEvent && (
        <dialog
          id="eventDialog"
          className="event-dialog"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveEvent(null);
          }}
          onClose={() => setActiveEvent(null)}
        >
          <button className="dialog-close" onClick={() => setActiveEvent(null)} aria-label="Close">
            ×
          </button>
          <div className="dialog-content">
            {activeEvent.coverUrl && (
              <div className="dialog-image">
                <Photo src={activeEvent.coverUrl} alt={activeEvent.title} />
              </div>
            )}
            <div className="dialog-body">
              <div className="dialog-meta">
                <time className="event-date">
                  {activeEvent.startDate && formatFullDate(activeEvent.startDate)}
                  {activeEvent.endDate && activeEvent.endDate !== activeEvent.startDate && ` – ${formatFullDate(activeEvent.endDate)}`}
                </time>
                {activeEvent.venue && <span className="event-venue">{activeEvent.venue}</span>}
              </div>
              <h2 className="dialog-title">{activeEvent.title}</h2>
              <div className="dialog-text" dangerouslySetInnerHTML={{ __html: activeEvent.description || "" }} />
              {activeEvent.registrationUrl && (
                <a href={activeEvent.registrationUrl} target="_blank" rel="noopener noreferrer" className="register-btn">
                  Register
                </a>
              )}
            </div>
          </div>
        </dialog>
      )}

      <style jsx>{`
        .events-hero {
          padding: 60px 0 40px;
          background: var(--bg);
        }
        .wrap {
          max-width: var(--max);
          margin: 0 auto;
          padding: 0 24px;
        }
        .events-hero h1 {
          margin: 0 0 8px;
          font-size: clamp(32px, 5vw, 48px);
          font-weight: 700;
          color: var(--ink);
        }
        .sub {
          margin: 0 0 24px;
          color: var(--muted-ink);
          font-size: 1.1rem;
        }
        .scope-tabs {
          display: flex;
          gap: 8px;
          border-bottom: 2px solid var(--border);
          padding-bottom: 4px;
        }
        .scope-tabs button {
          padding: 10px 20px;
          background: transparent;
          border: none;
          border-bottom: 2px solid transparent;
          font-size: 14px;
          font-weight: 600;
          color: var(--muted-ink);
          cursor: pointer;
          transition: all 0.2s;
        }
        .scope-tabs button:hover {
          color: var(--ink);
        }
        .scope-tabs button.active {
          color: var(--primary);
          border-bottom-color: var(--primary);
        }
        .events-grid-section {
          padding: 40px 0 80px;
        }
        .events-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 24px;
        }
        .event-card {
          background: var(--card);
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          cursor: pointer;
          border: 1px solid var(--border);
        }
        .event-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.1);
        }
        .event-image {
          aspect-ratio: 16/9;
          overflow: hidden;
          background: var(--muted);
        }
        .event-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        .event-card:hover .event-image img {
          transform: scale(1.05);
        }
        .event-content {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .event-meta {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-bottom: 8px;
        }
        .event-date {
          font-size: 13px;
          color: var(--muted-ink);
        }
        .event-venue {
          font-size: 13px;
          color: var(--muted-ink);
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .event-venue::before {
          content: "";
          width: 14px;
          height: 14px;
          background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z'/%3E%3Ccircle cx='12' cy='10' r='3'/%3E%3C/svg%3E") no-repeat center;
          background-size: contain;
        }
        .event-title {
          margin: 0 0 8px;
          font-size: 20px;
          line-height: 1.3;
          color: var(--ink);
        }
        .event-description {
          flex: 1;
          margin: 0 0 16px;
          color: var(--muted-ink);
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .view-details {
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
          transition: opacity 0.2s;
        }
        .view-details:hover {
          opacity: 0.8;
        }
        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: var(--muted-ink);
        }
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 40px;
          padding: 20px 0;
        }
        .page-link {
          padding: 10px 20px;
          background: var(--primary);
          color: white;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 500;
          transition: opacity 0.2s;
        }
        .page-link:hover {
          opacity: 0.9;
        }
        .page-info {
          color: var(--muted-ink);
          font-size: 14px;
        }
        .event-dialog {
          max-width: 700px;
          width: 92vw;
          max-height: 85vh;
          overflow: auto;
          border: none;
          border-radius: 16px;
          padding: 0;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .event-dialog::backdrop {
          background: rgba(0,0,0,0.5);
        }
        .dialog-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 40px;
          height: 40px;
          border: none;
          background: var(--card);
          border-radius: 50%;
          font-size: 24px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          z-index: 10;
        }
        .dialog-close:hover {
          background: var(--muted);
        }
        .dialog-content {
          display: flex;
          flex-direction: column;
        }
        .dialog-image {
          aspect-ratio: 16/9;
          overflow: hidden;
        }
        .dialog-body {
          padding: 32px;
        }
        .dialog-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }
        .dialog-title {
          margin: 0 0 20px;
          font-size: clamp(24px, 4vw, 32px);
          line-height: 1.2;
          color: var(--ink);
        }
        .dialog-text {
          line-height: 1.8;
          color: var(--ink);
          margin-bottom: 24px;
        }
        .dialog-text h1,
        .dialog-text h2,
        .dialog-text h3,
        .dialog-text h4 {
          color: var(--ink);
          margin-top: 2rem;
          margin-bottom: 1rem;
        }
        .dialog-text p { margin-bottom: 1.5rem; }
        .dialog-text ul,
        .dialog-text ol { margin-bottom: 1.5rem; padding-left: 2rem; }
        .dialog-text li { margin-bottom: 0.5rem; }
        .dialog-text blockquote {
          border-left: 4px solid var(--primary);
          padding-left: 1.5rem;
          margin: 2rem 0;
          color: var(--muted-ink);
          font-style: italic;
        }
        .dialog-text a { color: var(--primary); text-decoration: underline; }
        .dialog-text img { max-width: 100%; height: auto; border-radius: 8px; margin: 1.5rem 0; }
        .register-btn {
          display: inline-block;
          padding: 14px 28px;
          background: var(--primary);
          color: white;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
          transition: opacity 0.2s;
        }
        .register-btn:hover { opacity: 0.9; }
        @media (max-width: 768px) {
          .events-grid {
            grid-template-columns: 1fr;
          }
          .dialog-body {
            padding: 20px;
          }
        }
      `}</style>
    </SiteShell>
  );
}