"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { Plus, Edit, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import "../../components/dashboard/shell.css";

const PUBLISHED_OPTIONS = [
  { value: "", label: "All" },
  { value: "true", label: "Published" },
  { value: "false", label: "Draft" },
];

export default function AdminGalleryPage() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ published: "", search: "", sort: "-createdAt" });
  const [pendingActions, setPendingActions] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(null);

  const fetchAlbums = useCallback(async () => {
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

      const res = await fetch(`/api/admin/albums?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setAlbums(data.albums || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          totalPages: data.totalPages || 0,
        }));
      } else {
        setError(data.error || "Failed to load albums");
      }
    } catch (err) {
      setError("Failed to load albums");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handlePublishToggle = async (albumId, currentPublished) => {
    const newPublished = !currentPublished;
    setPendingActions(prev => ({ ...prev, [albumId]: newPublished }));
    try {
      const res = await fetch(`/api/admin/albums/${albumId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isPublished: newPublished }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlbums(prev => prev.map(a => a._id === albumId ? data.album : a));
      } else {
        setError(data.error || "Failed to update album");
        setAlbums(prev => prev.map(a => a._id === albumId ? { ...a, isPublished: currentPublished } : a));
      }
    } catch (err) {
      setError("Failed to update album");
      console.error(err);
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[albumId];
        return next;
      });
    }
  };

  const handleDelete = async (albumId) => {
    setShowDeleteModal(null);
    setPendingActions(prev => ({ ...prev, [albumId]: "deleting" }));
    try {
      const res = await fetch(`/api/admin/albums/${albumId}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setAlbums(prev => prev.filter(a => a._id !== albumId));
        setPagination(prev => ({ ...prev, total: prev.total - 1 }));
      } else {
        setError(data.error || "Failed to delete album");
      }
    } catch (err) {
      setError("Failed to delete album");
      console.error(err);
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[albumId];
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

  if (loading && albums.length === 0) {
    return (
      <div className="admin-gallery">
        <PageHeader
          title="Gallery"
          subtitle="Manage photo albums"
        >
          <PillButton variant="blue" href="/admin/gallery/new" icon={<Plus width="16" height="16" strokeWidth={2} />}>
            Create Album
          </PillButton>
        </PageHeader>
        <Card>
          <div className="table-container">
            <table className="shell-table">
              <thead>
                <tr>
                  <th>Cover</th>
                  <th>Title</th>
                  <th>Images</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    <td><div className="skeleton" style={{ width: "60px", height: "60px", borderRadius: "6px" }} /></td>
                    <td><div className="skeleton" style={{ width: "200px", height: "16px" }} /></td>
                    <td><div className="skeleton" style={{ width: "60px", height: "16px" }} /></td>
                    <td><div className="skeleton" style={{ width: "100px", height: "24px" }} /></td>
                    <td><div className="skeleton" style={{ width: "100px", height: "24px" }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="admin-gallery">
      <PageHeader
        title="Gallery"
        subtitle="Manage photo albums"
      >
        <PillButton variant="blue" href="/admin/gallery/new" icon={<Plus width="16" height="16" strokeWidth={2} />}>
          Create Album
        </PillButton>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        <div className="filters-bar">
          <div className="filter-group search-group">
            <div className="shell-search-input">
              <Search className="shell-search-icon" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search albums..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                aria-label="Search albums"
              />
            </div>
          </div>
          <div className="filter-group">
            <select value={filters.published} onChange={(e) => handleFilterChange("published", e.target.value)} className="shell-select">
              {PUBLISHED_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <select value={filters.sort} onChange={(e) => handleFilterChange("sort", e.target.value)} className="shell-select">
              <option value="-createdAt">Created (Newest)</option>
              <option value="createdAt">Created (Oldest)</option>
              <option value="title">Title (A-Z)</option>
            </select>
          </div>
        </div>
      </Card>

      <Card>
        <div className="table-container">
          <table className="shell-table">
            <thead>
              <tr>
                <th>Cover</th>
                <th>Title</th>
                <th>Images</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {albums.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">No albums found</td>
                </tr>
              ) : (
                albums.map((album) => {
                  const pending = pendingActions[album._id];
                  return (
                    <tr key={album._id}>
                      <td>
                        <div className="album-info">
                          {album.coverUrl && (
                            <img src={album.coverUrl} alt="" className="album-thumb" />
                          )}
                          <div>
                            <strong>{album.title}</strong>
                            {album.slug && <span className="album-slug">/{album.slug}</span>}
                          </div>
                        </div>
                      </td>
                      <td>{album.title}</td>
                      <td>{album.images?.length || 0}</td>
                      <td>
                        <label className="toggle-switch">
                          <input
                            type="checkbox"
                            checked={album.isPublished}
                            onChange={() => handlePublishToggle(album._id, album.isPublished)}
                            disabled={!!pending && pending !== "deleting"}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                        <span className={`status-label ${album.isPublished ? "published" : "draft"}`}>
                          {pending === true ? "Publishing..." : pending === false ? "Unpublishing..." : (album.isPublished ? "Published" : "Draft")}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <Link href={`/admin/gallery/${album._id}/edit`}>
                            <PillButton variant="gray" size="sm" icon={<Edit width="14" height="14" strokeWidth={2} />}>
                              Edit
                            </PillButton>
                          </Link>
                          <PillButton
                            variant="red"
                            size="sm"
                            onClick={() => setShowDeleteModal(album._id)}
                            disabled={!!pendingActions[album._id]}
                            icon={<Trash2 width="14" height="14" strokeWidth={2} />}
                          >
                            {pendingActions[album._id] === "deleting" ? "Deleting..." : "Delete"}
                          </PillButton>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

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

      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Delete Album</h3>
            <p>Are you sure you want to delete this album? This action cannot be undone and will also delete all images in the album.</p>
            <div className="modal-actions">
              <PillButton variant="gray" onClick={() => setShowDeleteModal(null)}>Cancel</PillButton>
              <PillButton variant="red" onClick={() => handleDelete(showDeleteModal)}>Delete</PillButton>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-gallery {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .shell-search-input {
          position: relative;
          width: 100%;
        }
        .shell-search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          width: 18px;
          height: 18px;
          stroke-width: 2;
          color: var(--shell-muted);
          pointer-events: none;
        }
        .shell-search-input input {
          width: 100%;
          padding: 10px 14px 10px 40px;
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          font-size: 14px;
          background: var(--shell-card);
          color: var(--shell-ink);
        }
        .shell-search-input input:focus {
          outline: none;
          border-color: var(--shell-primary);
          box-shadow: 0 0 0 3px rgba(var(--shell-primary-rgb), 0.15);
        }
        .filters-bar {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          padding: 16px;
        }
        .filter-group {
          flex: 1;
          min-width: 180px;
        }
        .search-group {
          flex: 2;
          min-width: 280px;
        }
        .shell-select {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          font-size: 14px;
          background: var(--shell-card);
          color: var(--shell-ink);
        }
        .shell-select:focus {
          outline: none;
          border-color: var(--shell-primary);
          box-shadow: 0 0 0 3px rgba(var(--shell-primary-rgb), 0.15);
        }
        .table-container {
          overflow-x: auto;
        }
        .shell-table {
          width: 100%;
          border-collapse: collapse;
        }
        .shell-table th,
        .shell-table td {
          padding: 14px 16px;
          text-align: left;
          border-bottom: 1px solid var(--shell-border);
          font-size: 14px;
        }
        .shell-table th {
          background: var(--shell-bg);
          font-weight: 600;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--shell-muted);
        }
        .shell-table tr:last-child td {
          border-bottom: none;
        }
        .shell-table tr:hover td {
          background: var(--shell-bg);
        }
        .empty-state {
          text-align: center;
          color: var(--shell-muted);
          padding: 48px !important;
        }
        .album-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .album-thumb {
          width: 60px;
          height: 60px;
          object-fit: cover;
          border-radius: 6px;
          flex-shrink: 0;
        }
        .album-slug {
          display: block;
          font-size: 12px;
          color: var(--shell-muted);
          font-weight: 400;
          margin-top: 2px;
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
          background-color: var(--shell-border);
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
          background-color: var(--shell-primary);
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
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 24px;
          padding: 16px;
        }
        .pagination-info {
          color: var(--shell-muted);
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
          background: var(--shell-card);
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
          color: var(--shell-muted);
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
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
      `}</style>
    </div>
  );
}