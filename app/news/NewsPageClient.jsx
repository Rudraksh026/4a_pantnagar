"use client";

import { useState } from "react";
import Link from "next/link";
import Photo from "@/app/components/shared/Photo";
import SiteShell from "@/app/components/layout/SiteShell";

export default function NewsPageClient({ news, pagination, nav, settings }) {
  const [activeNews, setActiveNews] = useState(null);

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
      <section className="news-hero">
        <div className="wrap">
          <h1>Newsroom</h1>
          <p className="sub">Latest updates, achievements, announcements and alumni stories.</p>
        </div>
      </section>

      <section className="news-grid-section">
        <div className="wrap">
          {news.length === 0 ? (
            <div className="empty-state">
              <p>No news articles found.</p>
            </div>
          ) : (
            <div className="news-grid" role="list">
              {news.map((item) => (
                <article key={item._id} role="listitem" className="news-card" onClick={() => setActiveNews(item)}>
                  <div className="news-image">
                    {item.coverUrl && <Photo src={item.coverUrl} alt={item.title} />}
                  </div>
                  <div className="news-content">
                    <div className="news-meta">
                      <time className="news-date">{formatDate(item.publishedAt || item.createdAt)}</time>
                      <span className="news-category">News</span>
                    </div>
                    <h2 className="news-title">{item.title}</h2>
                    {item.summary && <p className="news-summary">{item.summary}</p>}
                    <Link href={`/news/${item.slug}`} className="read-more" onClick={(e) => e.stopPropagation()}>
                      Read More
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              {pagination.page > 1 && (
                <Link href={`/news?page=${pagination.page - 1}`} className="page-link">
                  Previous
                </Link>
              )}
              <span className="page-info">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              {pagination.page < pagination.totalPages && (
                <Link href={`/news?page=${pagination.page + 1}`} className="page-link">
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      {activeNews && (
        <dialog
          id="newsDialog"
          className="news-dialog"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveNews(null);
          }}
          onClose={() => setActiveNews(null)}
        >
          <button className="dialog-close" onClick={() => setActiveNews(null)} aria-label="Close">
            ×
          </button>
          <div className="dialog-content">
            {activeNews.coverUrl && (
              <div className="dialog-image">
                <Photo src={activeNews.coverUrl} alt={activeNews.title} />
              </div>
            )}
            <div className="dialog-body">
              <div className="dialog-meta">
                <time className="news-date">{formatFullDate(activeNews.publishedAt || activeNews.createdAt)}</time>
                <span className="news-category">News</span>
              </div>
              <h2 className="dialog-title">{activeNews.title}</h2>
              <div className="dialog-text" dangerouslySetInnerHTML={{ __html: activeNews.content || "" }} />
            </div>
          </div>
        </dialog>
      )}

      <style jsx>{`
        .news-hero {
          padding: 60px 0 40px;
          background: var(--bg);
        }
        .wrap {
          max-width: var(--max);
          margin: 0 auto;
          padding: 0 24px;
        }
        .news-hero h1 {
          margin: 0 0 8px;
          font-size: clamp(32px, 5vw, 48px);
          font-weight: 700;
          color: var(--ink);
        }
        .sub {
          margin: 0;
          color: var(--muted-ink);
          font-size: 1.1rem;
        }
        .news-grid-section {
          padding: 40px 0 80px;
        }
        .news-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 24px;
        }
        .news-card {
          background: var(--card);
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          cursor: pointer;
          border: 1px solid var(--border);
        }
        .news-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.1);
        }
        .news-image {
          aspect-ratio: 16/9;
          overflow: hidden;
          background: var(--muted);
        }
        .news-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        .news-card:hover .news-image img {
          transform: scale(1.05);
        }
        .news-content {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .news-meta {
          display: flex;
          gap: 12px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }
        .news-date {
          font-size: 13px;
          color: var(--muted-ink);
        }
        .news-category {
          background: var(--primary);
          color: white;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }
        .news-title {
          margin: 0 0 8px;
          font-size: 20px;
          line-height: 1.3;
          color: var(--ink);
        }
        .news-summary {
          flex: 1;
          margin: 0 0 16px;
          color: var(--muted-ink);
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden.
        }
        .read-more {
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
          transition: opacity 0.2s;
        }
        .read-more:hover {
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
        .news-dialog {
          max-width: 800px;
          width: 92vw;
          max-height: 85vh;
          overflow: auto;
          border: none;
          border-radius: 16px;
          padding: 0;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .news-dialog::backdrop {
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
          z-index: 10.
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
          overflow: hidden.
        }
        .dialog-body {
          padding: 32px;
        }
        .dialog-meta {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
          flex-wrap: wrap.
        }
        .dialog-title {
          margin: 0 0 20px;
          font-size: clamp(24px, 4vw, 32px).
          line-height: 1.2;
          color: var(--ink).
        }
        .dialog-text {
          line-height: 1.8;
          color: var(--ink).
        }
        .dialog-text h1,
        .dialog-text h2,
        .dialog-text h3,
        .dialog-text h4 {
          color: var(--ink).
          margin-top: 2rem.
          margin-bottom: 1rem.
        }
        .dialog-text p {
          margin-bottom: 1.5rem.
        }
        .dialog-text ul,
        .dialog-text ol {
          margin-bottom: 1.5rem.
          padding-left: 2rem.
        }
        .dialog-text li {
          margin-bottom: 0.5rem.
        }
        .dialog-text blockquote {
          border-left: 4px solid var(--primary).
          padding-left: 1.5rem.
          margin: 2rem 0.
          color: var(--muted-ink).
          font-style: italic.
        }
        .dialog-text a {
          color: var(--primary).
          text-decoration: underline.
        }
        .dialog-text img {
          max-width: 100%.
          height: auto.
          border-radius: 8px.
          margin: 1.5rem 0.
        }
        @media (max-width: 768px) {
          .news-grid {
            grid-template-columns: 1fr.
          }
          .dialog-body {
            padding: 20px.
          }
        }
      `}</style>
    </SiteShell>
  );
}