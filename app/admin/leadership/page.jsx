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

const GROUPS = [
  { value: "", label: "All Groups" },
  { value: "Office Bearers", label: "Office Bearers" },
  { value: "Executive Committee", label: "Executive Committee" },
  { value: "Chapter Heads", label: "Chapter Heads" },
];

export default function AdminLeadershipPage() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ published: "", group: "", search: "", sort: "order" });
  const [pendingActions, setPendingActions] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(null);

  const fetchLeaders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sort: filters.sort,
      });
      if (filters.published) params.set("published", filters.published);
      if (filters.group) params.set("group", filters.group);
      if (filters.search) params.set("search", filters.search);

      const res = await fetch(`/api/admin/leaders?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setLeaders(data.leaders || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          totalPages: data.totalPages || 0,
        }));
      } else {
        setError(data.error || "Failed to load leaders");
      }
    } catch (err) {
      setError("Failed to load leaders");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchLeaders();
  }, [fetchLeaders]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handlePublishToggle = async (leaderId, currentPublished) => {
    const newPublished = !currentPublished;
    setPendingActions(prev => ({ ...prev, [leaderId]: newPublished }));
    try {
      const res = await fetch(`/api/admin/leaders/${leaderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isPublished: newPublished }),
      });
      const data = await res.json();
      if (res.ok) {
        setLeaders(prev => prev.map(l => l._id === leaderId ? data.leader : l));
      } else {
        setError(data.error || "Failed to update leader");
        setLeaders(prev => prev.map(l => l._id === leaderId ? { ...l, isPublished: currentPublished } : l));
      }
    } catch (err) {
      setError("Failed to update leader");
      console.error(err);
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[leaderId];
        return next;
      });
    }
  };

  const handleDelete = async (leaderId) => {
    setShowDeleteModal(null);
    setPendingActions(prev => ({ ...prev, [leaderId]: "deleting" }));
    try {
      const res = await fetch(`/api/admin/leaders/${leaderId}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setLeaders(prev => prev.filter(l => l._id !== leaderId));
        setPagination(prev => ({ ...prev, total: prev.total - 1 }));
      } else {
        setError(data.error || "Failed to delete leader");
      }
    } catch (err) {
      setError("Failed to delete leader");
      console.error(err);
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[leaderId];
        return next;
      });
    }
  };

  if (loading && leaders.length === 0) {
    return (
      <div className="admin-leadership">
        <PageHeader
          title="Leadership"
          subtitle="Manage leadership team members"
        >
          <PillButton variant="blue" href="/admin/leadership/new" icon={<Plus width="16" height="16" strokeWidth={2} />}>
            Add Leader
          </PillButton>
        </PageHeader>
        <Card>
          <div className="table-container">
            <table className="shell-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Designation</th>
                  <th>Group</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    <td><div className="skeleton" style={{ width: "200px", height: "16px" }} /></td>
                    <td><div className="skeleton" style={{ width: "180px", height: "16px" }} /></td>
                    <td><div className="skeleton" style={{ width: "150px", height: "24px" }} /></td>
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
    <div className="admin-leadership">
      <PageHeader
        title="Leadership"
        subtitle="Manage leadership team members"
      >
        <PillButton variant="blue" href="/admin/leadership/new" icon={<Plus width="16" height="16" strokeWidth={2} />}>
          Add Leader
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
                placeholder="Search leaders..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                aria-label="Search leaders"
              />
            </div>
          </div>
          <div className="filter-group">
            <select value={filters.published} onChange={(e) => handleFilterChange("published", e.target.value)} className="shell-select">
              {PUBLISHED_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <select value={filters.group} onChange={(e) => handleFilterChange("group", e.target.value)} className="shell-select">
              {GROUPS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <select value={filters.sort} onChange={(e) => handleFilterChange("sort", e.target.value)} className="shell-select">
              <option value="order">Order (Ascending)</option>
              <option value="-order">Order (Descending)</option>
              <option value="name">Name (A-Z)</option>
              <option value="-name">Name (Z-A)</option>
              <option value="-createdAt">Created (Newest)</option>
            </select>
          </div>
        </div>
      </Card>

      <Card>
        <div className="table-container">
          <table className="shell-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Designation</th>
                <th>Group</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">No leaders found</td>
                </tr>
              ) : (
                leaders.map((leader) => {
                  const pending = pendingActions[leader._id];
                  return (
                    <tr key={leader._id}>
                      <td>
                        <div className="leader-info">
                          {leader.photoUrl && (
                            <img src={leader.photoUrl} alt="" className="leader-thumb" />
                          )}
                          <div>
                            <strong>{leader.name}</strong>
                            {leader.bio && <p className="leader-bio">{leader.bio}</p>}
                          </div>
                        </div>
                      </td>
                      <td>{leader.designation}</td>
                      <td><span className="group-badge">{leader.group}</span></td>
                      <td>
                        <label className="toggle-switch">
                          <input
                            type="checkbox"
                            checked={leader.isPublished}
                            onChange={() => handlePublishToggle(leader._id, leader.isPublished)}
                            disabled={!!pending && pending !== "deleting"}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                        <span className={`status-label ${leader.isPublished ? "published" : "draft"}`}>
                          {pending === true ? "Publishing..." : pending === false ? "Unpublishing..." : (leader.isPublished ? "Published" : "Draft")}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <Link href={`/admin/leadership/${leader._id}/edit`}>
                            <PillButton variant="gray" size="sm" icon={<Edit width="14" height="14" strokeWidth={2} />}>
                              Edit
                            </PillButton>
                          </Link>
                          <PillButton
                            variant="red"
                            size="sm"
                            onClick={() => setShowDeleteModal(leader._id)}
                            disabled={!!pendingActions[leader._id]}
                            icon={<Trash2 width="14" height="14" strokeWidth={2} />}
                          >
                            {pendingActions[leader._id] === "deleting" ? "Deleting..." : "Delete"}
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
            <h3>Delete Leader</h3>
            <p>Are you sure you want to delete this leader? This action cannot be undone.</p>
            <div className="modal-actions">
              <PillButton variant="gray" onClick={() => setShowDeleteModal(null)}>Cancel</PillButton>
              <PillButton variant="red" onClick={() => handleDelete(showDeleteModal)}>Delete</PillButton>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-leadership {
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
        .leader-info {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .leader-thumb {
          width: 50px;
          height: 50px;
          object-fit: cover;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .leader-bio {
          margin: 4px 0 0;
          font-size: 13px;
          color: var(--shell-muted);
          max-width: 300px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .group-badge {
          display: inline-block;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
          background: var(--shell-primary-light);
          color: var(--shell-primary-dark);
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