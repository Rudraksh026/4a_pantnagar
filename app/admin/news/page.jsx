"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const PUBLISHED_OPTIONS = [
  { value: "", label: "All" },
  { value: "true", label: "Published" },
  { value: "false", label: "Draft" },
];

export default function AdminNewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ published: "", search: "", sort: "-publishedAt" });
  const [pendingActions, setPendingActions] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sort: filters.sort,
      });
      if (filters.published) params.set("published", filters.published);
      if (filters.search) params.set("search", filters.search);

      const res = await fetch(`/api/admin/news?${params}`, { credentials: "include" });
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
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handlePublishToggle = async (newsId, currentPublished) => {
    const newPublished = !currentPublished;
    setPendingActions(prev => ({ ...prev, [newsId]: newPublished }));
    try {
      const res = await fetch(`/api/admin/news/${newsId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isPublished: newPublished }),
      });
      const data = await res.json();
      if (res.ok) {
        setNews(prev => prev.map(n => n._id === newsId ? data.news : n));
      } else {
        setError(data.error || "Failed to update news");
        setNews(prev => prev.map(n => n._id === newsId ? { ...n, isPublished: currentPublished } : n));
      }
    } catch (err) {
      setError("Failed to update news");
      console.error(err);
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[newsId];
        return next;
      });
    }
  };

  const handleDelete = async (newsId) => {
    setShowDeleteModal(null);
    setPendingActions(prev => ({ ...prev, [newsId]: "deleting" }));
    try {
      const res = await fetch(`/api/admin/news/${newsId}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setNews(prev => prev.filter(n => n._id !== newsId));
        setPagination(prev => ({ ...prev, total: prev.total - 1 }));
      } else {
        setError(data.error || "Failed to delete news");
      }
    } catch (err) {
      setError("Failed to delete news");
      console.error(err);
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[newsId];
        return next;
      });
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading && news.length === 0) {
    return (
      <div className="admin-news">
        <div className="page-header">
          <h1>News</h1>
          <Link href="/admin/news/new" className="btn btn-primary">Write Article</Link>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Published</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td><div className="skeleton" style={{ width: "250px", height: "16px" }} /></td>
                  <td><div className="skeleton" style={{ width: "120px", height: "16px" }} /></td>
                  <td><div className="skeleton" style={{ width: "100px", height: "24px" }} /></td>
                  <td><div className="skeleton" style={{ width: "100px", height: "24px" }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-news">
      <div className="page-header">
        <h1>News</h1>
        <Link href="/admin/news/new" className="btn btn-primary">Write Article</Link>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="filters-bar">
        <div className="filter-group">
          <input
            type="search"
            placeholder="Search articles..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-group">
          <select value={filters.published} onChange={(e) => handleFilterChange("published", e.target.value)}>
            {PUBLISHED_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <select value={filters.sort} onChange={(e) => handleFilterChange("sort", e.target.value)}>
            <option value="-publishedAt">Published (Newest)</option>
            <option value="publishedAt">Published (Oldest)</option>
            <option value="-createdAt">Created (Newest)</option>
            <option value="title">Title (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Published</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {news.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-state">No news articles found</td>
              </tr>
            ) : (
              news.map((article) => {
                const pending = pendingActions[article._id];
                return (
                  <tr key={article._id}>
                    <td>
                      <div className="news-info">
                        {article.coverUrl && (
                          <img src={article.coverUrl} alt="" className="news-thumb" />
                        )}
                        <div>
                          <strong>{article.title}</strong>
                          {article.slug && <span className="news-slug">/{article.slug}</span>}
                          {article.summary && <p className="news-summary">{article.summary}</p>}
                        </div>
                      </div>
                    </td>
                    <td>
                      {article.publishedAt ? formatDate(article.publishedAt) : "Not published"}
                    </td>
                    <td>
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          checked={article.isPublished}
                          onChange={() => handlePublishToggle(article._id, article.isPublished)}
                          disabled={!!pending && pending !== "deleting"}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                      <span className={`status-label ${article.isPublished ? "published" : "draft"}`}>
                        {pending === true ? "Publishing..." : pending === false ? "Unpublishing..." : (article.isPublished ? "Published" : "Draft")}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link href={`/admin/news/${article._id}/edit`} className="btn btn-sm btn-secondary">
                          Edit
                        </Link>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => setShowDeleteModal(article._id)}
                          disabled={!!pendingActions[article._id]}
                        >
                          {pendingActions[article._id] === "deleting" ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page <= 1}
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages}
          >
            Next
          </button>
        </div>
      )}

      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Delete Article</h3>
            <p>Are you sure you want to delete this news article? This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowDeleteModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(showDeleteModal)}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-news {
          max-width: 1200px;
        }
        .page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }
        .page-header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
        }
        .error-banner {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 16px;
          font-size: 14px;
        }
        .filters-bar {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 20px;
          padding: 16px;
          background: var(--w);
          border: 1px solid var(--border);
          border-radius: 12px;
        }
        .filter-group {
          flex: 1;
          min-width: 180px;
        }
        .search-input, select {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 14px;
          background: var(--w);
          color: var(--ink);
        }
        .search-input:focus, select:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.15);
        }
        .table-container {
          background: var(--w);
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th, td {
          padding: 14px 16px;
          text-align: left;
          border-bottom: 1px solid var(--border);
        }
        th {
          background: var(--muted);
          font-weight: 600;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--muted-ink);
        }
        td {
          font-size: 14px;
        }
        tr:last-child td {
          border-bottom: none;
        }
        tr:hover td {
          background: var(--muted);
        }
        .empty-state {
          text-align: center;
          color: var(--muted-ink);
          padding: 48px !important;
        }
        .news-info {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .news-thumb {
          width: 60px;
          height: 60px;
          object-fit: cover;
          border-radius: 6px;
          flex-shrink: 0;
        }
        .news-slug {
          display: block;
          font-size: 12px;
          color: var(--muted-ink);
          font-weight: 400;
          margin-top: 2px;
        }
        .news-summary {
          margin: 4px 0 0;
          font-size: 13px;
          color: var(--muted-ink);
          max-width: 400px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
          margin-right: 8px;
        }
        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        .toggle-slider {
          position: absolute;
          cursor: pointer;
          top: 0; left: 0; right: 0; bottom: 0;
          background-color: #e5e7eb;
          transition: 0.2s;
          border-radius: 24px;
        }
        .toggle-slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: 0.2s;
          border-radius: 50%;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }
        .toggle-switch input:checked + .toggle-slider {
          background-color: var(--primary);
        }
        .toggle-switch input:checked + .toggle-slider:before {
          transform: translateX(20px);
        }
        .toggle-switch input:disabled + .toggle-slider {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .status-label {
          font-size: 13px;
          font-weight: 500;
        }
        .status-label.published { color: #166534; }
        .status-label.draft { color: #92400e; }
        .action-buttons {
          display: flex;
          gap: 8px;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
          text-decoration: none;
        }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-sm { padding: 6px 12px; font-size: 12px; }
        .btn-primary { background: var(--primary); color: #fff; }
        .btn-primary:hover:not(:disabled) { filter: brightness(1.1); }
        .btn-danger { background: #ef4444; color: #fff; }
        .btn-danger:hover:not(:disabled) { filter: brightness(1.1); }
        .btn-secondary { background: var(--muted); color: var(--ink); border: 1px solid var(--border); }
        .btn-secondary:hover:not(:disabled) { background: var(--border); }
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 24px;
          padding: 16px;
        }
        .pagination-info {
          color: var(--muted-ink);
          font-size: 14px;
        }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 24px;
        }
        .modal {
          background: var(--w);
          border-radius: 12px;
          padding: 24px;
          max-width: 400px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .modal h3 {
          margin: 0 0 12px;
          font-size: 18px;
        }
        .modal p {
          margin: 0 0 24px;
          color: var(--muted-ink);
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        .skeleton {
          background: linear-gradient(90deg, var(--muted) 25%, var(--border) 50%, var(--muted) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}