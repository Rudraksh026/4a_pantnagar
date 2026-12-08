"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Photo from "../../components/shared/Photo";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function DashboardEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [scope, setScope] = useState("upcoming");

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        scope: scope,
      });
      const res = await fetch(`/api/events?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setEvents(data.events || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          totalPages: data.totalPages || 0,
        }));
      } else {
        setError(data.error || "Failed to load events");
      }
    } catch (err) {
      setError("Failed to load events");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [pagination.page, scope]);

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleScopeChange = (newScope) => {
    setScope(newScope);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading && events.length === 0) {
    return (
      <div className="shell-container">
        <PageHeader title="Events" subtitle="Upcoming and past alumni events" />
        <Card>
          <div className="skeleton" style={{ height: "400px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  return (
    <div className="shell-container">
      <PageHeader title="Events" subtitle="Upcoming and past alumni events" />

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        <div className="scope-tabs">
          <button
            className={scope === "upcoming" ? "active" : ""}
            onClick={() => handleScopeChange("upcoming")}
          >
            Upcoming
          </button>
          <button
            className={scope === "past" ? "active" : ""}
            onClick={() => handleScopeChange("past")}
          >
            Past Events
          </button>
        </div>

        {events.length === 0 ? (
          <div className="shell-empty" style={{ padding: "60px 20px" }}>
            <svg className="shell-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <h3 className="shell-empty-title">
              {scope === "upcoming" ? "No Upcoming Events" : "No Past Events"}
            </h3>
            <p className="shell-empty-text">
              {scope === "upcoming"
                ? "No upcoming events at the moment. Check back soon!"
                : "No past events found."}
            </p>
          </div>
        ) : (
          <div className="events-list">
            {events.map((event) => (
              <article key={event._id} className="event-item">
                <div className="event-item-image">
                  {event.coverUrl && <Photo src={event.coverUrl} alt={event.title} />}
                </div>
                <div className="event-item-content">
                  <div className="event-item-meta">
                    <time className="event-date">
                      {event.startDate && formatDate(event.startDate)}
                      {event.endDate && event.endDate !== event.startDate && ` – ${formatDate(event.endDate)}`}
                    </time>
                    {event.venue && <span className="event-venue">{event.venue}</span>}
                  </div>
                  <h3 className="event-item-title">
                    <Link href={`/events/${event.slug}`}>{event.title}</Link>
                  </h3>
                  {event.description && <p className="event-item-description">{event.description}</p>}
                  <Link href={`/events/${event.slug}`} className="view-details">View Details</Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <PillButton
              variant="gray"
              size="sm"
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              icon={<ChevronLeft width="14" height="14" strokeWidth={2} />}
            >
              Previous
            </PillButton>
            <span className="pagination-info">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <PillButton
              variant="gray"
              size="sm"
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              icon={<ChevronRight width="14" height="14" strokeWidth={2} />}
            >
              Next
            </PillButton>
          </div>
        )}
      </Card>

      <style jsx>{`
        .shell-container {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .skeleton {
          background: linear-gradient(90deg, var(--shell-muted) 25%, var(--shell-border) 50%, var(--shell-muted) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .scope-tabs {
          display: flex;
          gap: 8px;
          border-bottom: 2px solid var(--shell-border);
          padding-bottom: 4px;
          margin-bottom: 24px;
        }
        .scope-tabs button {
          padding: 10px 20px;
          background: transparent;
          border: none;
          border-bottom: 2px solid transparent;
          font-size: 14px;
          font-weight: 600;
          color: var(--shell-muted);
          cursor: pointer;
          transition: all 0.2s;
        }
        .scope-tabs button:hover {
          color: var(--shell-ink);
        }
        .scope-tabs button.active {
          color: var(--shell-primary);
          border-bottom-color: var(--shell-primary);
        }
        .events-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .event-item {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 16px;
          padding: 16px;
          background: var(--shell-card);
          border: 1px solid var(--shell-border);
          border-radius: var(--shell-radius);
          transition: box-shadow 0.2s;
        }
        .event-item:hover {
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        }
        .event-item-image {
          aspect-ratio: 4/3;
          border-radius: 6px;
          overflow: hidden;
          background: var(--shell-muted);
        }
        .event-item-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .event-item-content {
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
        }
        .event-item-meta {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-bottom: 8px;
        }
        .event-date {
          font-size: 13px;
          color: var(--shell-muted);
        }
        .event-venue {
          font-size: 13px;
          color: var(--shell-muted);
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
        .event-item-title {
          margin: 0 0 8px;
          font-size: 18px;
          line-height: 1.3;
        }
        .event-item-title a {
          color: var(--shell-ink);
          text-decoration: none;
          transition: color 0.2s;
        }
        .event-item-title a:hover {
          color: var(--shell-primary);
        }
        .event-item-description {
          margin: 0 0 12px;
          color: var(--shell-muted);
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .view-details {
          color: var(--shell-primary);
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
          transition: opacity 0.2s;
          align-self: flex-start;
        }
        .view-details:hover {
          opacity: 0.8;
        }
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 24px;
          padding-top: 16px;
          border-top: 1px solid var(--shell-border);
        }
        .pagination-info {
          color: var(--shell-muted);
          font-size: 14px;
        }
        @media (max-width: 768px) {
          .event-item {
            grid-template-columns: 1fr;
          }
          .event-item-image {
            aspect-ratio: 16/9;
          }
        }
      `}</style>
    </div>
  );
}