"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Photo from "../../components/shared/Photo";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function DashboardNewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      const res = await fetch(`/api/news?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setNews(data.news || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          totalPages: data.totalPages || 0,
        }));
      } else {
        setError(data.error || "Failed to load news");
      }
    } catch (err) {
      setError("Failed to load news");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [pagination.page]);

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading && news.length === 0) {
    return (
      <div className="shell-container">
        <PageHeader title="Newsroom" subtitle="Latest alumni news and updates" />
        <Card>
          <div className="skeleton" style={{ height: "400px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  return (
    <div className="shell-container">
      <PageHeader title="Newsroom" subtitle="Latest alumni news and updates" />

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        {news.length === 0 ? (
          <div className="shell-empty" style={{ padding: "60px 20px" }}>
            <svg className="shell-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2z" />
              <polyline points="2 22 2 22" />
              <path d="M2 12h20" />
              <path d="M8 6h2" />
              <path d="M8 10h2" />
              <path d="M8 14h2" />
              <path d="M8 18h2" />
            </svg>
            <h3 className="shell-empty-title">No News Articles</h3>
            <p className="shell-empty-text">No published news articles found.</p>
          </div>
        ) : (
          <div className="news-list">
            {news.map((item) => (
              <article key={item._id} className="news-item">
                <div className="news-item-image">
                  {item.coverUrl && <Photo src={item.coverUrl} alt={item.title} />}
                </div>
                <div className="news-item-content">
                  <div className="news-item-meta">
                    <time className="news-date">{formatDate(item.publishedAt || item.createdAt)}</time>
                    <span className="news-category">News</span>
                  </div>
                  <h3 className="news-item-title">
                    <Link href={`/news/${item.slug}`}>{item.title}</Link>
                  </h3>
                  {item.summary && <p className="news-item-summary">{item.summary}</p>}
                  <Link href={`/news/${item.slug}`} className="read-more">Read More</Link>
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
        .news-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .news-item {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 16px;
          padding: 16px;
          background: var(--shell-card);
          border: 1px solid var(--shell-border);
          border-radius: var(--shell-radius);
          transition: box-shadow 0.2s;
        }
        .news-item:hover {
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        }
        .news-item-image {
          aspect-ratio: 4/3;
          border-radius: 6px;
          overflow: hidden;
          background: var(--shell-muted);
        }
        .news-item-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .news-item-content {
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
        }
        .news-item-meta {
          display: flex;
          gap: 12px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }
        .news-date {
          font-size: 13px;
          color: var(--shell-muted);
        }
        .news-category {
          background: var(--shell-primary);
          color: white;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }
        .news-item-title {
          margin: 0 0 8px;
          font-size: 18px;
          line-height: 1.3;
        }
        .news-item-title a {
          color: var(--shell-ink);
          text-decoration: none;
          transition: color 0.2s;
        }
        .news-item-title a:hover {
          color: var(--shell-primary);
        }
        .news-item-summary {
          margin: 0 0 12px;
          color: var(--shell-muted);
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .read-more {
          color: var(--shell-primary);
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
          transition: opacity 0.2s;
          align-self: flex-start;
        }
        .read-more:hover {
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
          .news-item {
            grid-template-columns: 1fr;
          }
          .news-item-image {
            aspect-ratio: 16/9;
          }
        }
      `}</style>
    </div>
  );
}