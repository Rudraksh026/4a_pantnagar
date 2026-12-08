"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const MEMBERSHIP_OPTIONS = [
  { value: "", label: "All Membership" },
  { value: "life", label: "Life Member" },
  { value: "general", label: "General" },
];

const BATCH_OPTIONS = Array.from({ length: 30 }, (_, i) => {
  const year = new Date().getFullYear() - i;
  return { value: String(year), label: String(year) };
});

export default function AdminAlumniPage() {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [filters, setFilters] = useState({
    q: "",
    status: "",
    membershipType: "",
    batch: "",
    sort: "-createdAt",
  });
  const [counts, setCounts] = useState({ all: 0, pending: 0, approved: 0, rejected: 0, life: 0 });
  const [pendingActions, setPendingActions] = useState({});
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [dialogState, setDialogState] = useState({
    type: null,
    userId: null,
    userName: null,
    reason: "",
    lifeMemberId: "",
  });

  const fetchAlumni = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sort: filters.sort,
      });
      if (filters.q) params.set("q", filters.q);
      if (filters.status) params.set("status", filters.status);
      if (filters.membershipType) params.set("membershipType", filters.membershipType);
      if (filters.batch) params.set("batch", filters.batch);

      const res = await fetch(`/api/admin/alumni?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setAlumni(data.items || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          pages: data.pages || 0,
        }));
        setCounts(data.counts || { all: 0, pending: 0, approved: 0, rejected: 0, life: 0 });
      } else {
        setError(data.error || "Failed to load alumni");
      }
    } catch (err) {
      setError("Failed to load alumni");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchAlumni();
  }, [fetchAlumni]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleSelectionChange = (id, checked) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(new Set(alumni.map(a => a._id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const openDialog = (type, userId, userName, lifeMemberId = "") => {
    setDialogState({ type, userId, userName, reason: "", lifeMemberId });
  };

  const closeDialog = () => {
    setDialogState({ type: null, userId: null, userName: null, reason: "", lifeMemberId: "" });
  };

  const handleDialogConfirm = async () => {
    const { type, userId, reason, lifeMemberId } = dialogState;
    if (!userId) return;

    setPendingActions(prev => ({ ...prev, [userId]: true }));

    try {
      let url = `/api/admin/alumni/${userId}`;
      let method = "POST";
      let body = {};

      if (type === "approve") {
        url += "/approve";
      } else if (type === "reject") {
        url += "/reject";
        body = { reason };
      } else if (type === "membership") {
        url += "/membership";
        if (lifeMemberId.trim()) {
          // Has lifeMemberId - making life member
          body = { membershipType: "life", lifeMemberId: lifeMemberId.trim() };
        } else {
          // No lifeMemberId - removing life membership
          body = { membershipType: "general" };
        }
      } else if (type === "delete") {
        method = "DELETE";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: method !== "DELETE" ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();

      if (res.ok) {
        if (type === "delete") {
          setAlumni(prev => prev.filter(a => a._id !== userId));
          setPagination(prev => ({ ...prev, total: prev.total - 1 }));
        } else {
          setAlumni(prev => prev.map(a => a._id === userId ? data.user : a));
        }
        fetchAlumni(); // Refresh counts
      } else {
        setError(data.error || "Action failed");
      }
    } catch (err) {
      setError("Action failed");
      console.error(err);
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
      closeDialog();
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedIds.size === 0) return;
    if (action === "reject" && !dialogState.reason) {
      setError("Rejection reason is required for bulk reject");
      return;
    }

    setBulkActionLoading(true);
    try {
      const res = await fetch("/api/admin/alumni/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ids: Array.from(selectedIds),
          action,
          reason: dialogState.reason,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        fetchAlumni();
        setSelectedIds(new Set());
        closeDialog();
      } else {
        setError(data.error || "Bulk action failed");
      }
    } catch (err) {
      setError("Bulk action failed");
      console.error(err);
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleMembershipToggle = (user) => {
    if (user.membershipType === "life") {
      openDialog("membership", user._id, user.name, user.lifeMemberId || "");
    } else {
      openDialog("membership", user._id, user.name, "");
    }
  };

  const getStatusBadge = (status, pending) => {
    const labels = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
    return (
      <span className={`status-badge status-${status} ${pending ? "pending-action" : ""}`}>
        {pending ? "Updating..." : labels[status] || status}
      </span>
    );
  };

  const getMembershipBadge = (type, lifeMemberId) => {
    return (
      <span className={`membership-badge membership-${type}`}>
        {type === "life" ? "Life Member" : "General"}
        {type === "life" && lifeMemberId && <span className="life-member-id"> ({lifeMemberId})</span>}
      </span>
    );
  };

  if (loading && alumni.length === 0) {
    return (
      <div className="admin-alumni">
        <div className="page-header">
          <h1>Alumni Management</h1>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th><input type="checkbox" /></th>
                <th>Name</th>
                <th>Email</th>
                <th>Batch</th>
                <th>Branch</th>
                <th>Status</th>
                <th>Membership</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td><input type="checkbox" /></td>
                  <td><div className="skeleton" style={{ width: "120px", height: "16px" }} /></td>
                  <td><div className="skeleton" style={{ width: "180px", height: "16px" }} /></td>
                  <td><div className="skeleton" style={{ width: "60px", height: "16px" }} /></td>
                  <td><div className="skeleton" style={{ width: "100px", height: "16px" }} /></td>
                  <td><div className="skeleton" style={{ width: "80px", height: "24px" }} /></td>
                  <td><div className="skeleton" style={{ width: "100px", height: "16px" }} /></td>
                  <td><div className="skeleton" style={{ width: "100px", height: "16px" }} /></td>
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
    <div className="admin-alumni">
      <div className="page-header">
        <h1>Alumni Management</h1>
        <div className="header-actions">
          <span className="total-count">{pagination.total} total alumni</span>
        </div>
      </div>

      {/* Status Tabs with Counts */}
      <div className="status-tabs">
        <button
          className={`status-tab ${filters.status === "" ? "active" : ""}`}
          onClick={() => handleFilterChange("status", "")}
        >
          All <span className="tab-count">{counts.all}</span>
        </button>
        <button
          className={`status-tab ${filters.status === "pending" ? "active" : ""}`}
          onClick={() => handleFilterChange("status", "pending")}
        >
          Pending <span className="tab-count">{counts.pending}</span>
        </button>
        <button
          className={`status-tab ${filters.status === "approved" ? "active" : ""}`}
          onClick={() => handleFilterChange("status", "approved")}
        >
          Approved <span className="tab-count">{counts.approved}</span>
        </button>
        <button
          className={`status-tab ${filters.status === "rejected" ? "active" : ""}`}
          onClick={() => handleFilterChange("status", "rejected")}
        >
          Rejected <span className="tab-count">{counts.rejected}</span>
        </button>
        <span className="tab-divider" />
        <span className="life-count">Life Members: {counts.life}</span>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="filters-bar">
        <div className="filter-group search-group">
          <input
            type="search"
            placeholder="Search name, email, or phone..."
            value={filters.q}
            onChange={(e) => handleFilterChange("q", e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-group">
          <select value={filters.membershipType} onChange={(e) => handleFilterChange("membershipType", e.target.value)}>
            {MEMBERSHIP_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <select value={filters.batch} onChange={(e) => handleFilterChange("batch", e.target.value)}>
            {BATCH_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <select value={filters.sort} onChange={(e) => handleFilterChange("sort", e.target.value)}>
            <option value="-createdAt">Newest First</option>
            <option value="createdAt">Oldest First</option>
            <option value="name">Name (A-Z)</option>
            <option value="-name">Name (Z-A)</option>
          </select>
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="bulk-actions-bar">
          <span>{selectedIds.size} selected</span>
          <div className="bulk-buttons">
            <button
              className="btn btn-primary"
              onClick={() => {
                openDialog("bulk-approve", null, null);
                setDialogState(prev => ({ ...prev, type: "bulk-approve" }));
              }}
              disabled={bulkActionLoading}
            >
              Approve Selected
            </button>
            <button
              className="btn btn-danger"
              onClick={() => {
                openDialog("bulk-reject", null, null);
                setDialogState(prev => ({ ...prev, type: "bulk-reject" }));
              }}
              disabled={bulkActionLoading}
            >
              Reject Selected
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedIds(new Set())}
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th style={{ width: "40px" }}>
                <input
                  type="checkbox"
                  checked={alumni.length > 0 && selectedIds.size === alumni.length}
                  onChange={handleSelectAll}
                  disabled={alumni.length === 0}
                />
              </th>
              <th>Name</th>
              <th>Email</th>
              <th>Batch</th>
              <th>Branch</th>
              <th>Status</th>
              <th>Membership</th>
              <th>Registered</th>
              <th style={{ width: "200px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {alumni.length === 0 ? (
              <tr>
                <td colSpan={9} className="empty-state">No alumni found</td>
              </tr>
            ) : (
              alumni.map((user) => {
                const pendingStatus = pendingActions[user._id];
                return (
                  <tr key={user._id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(user._id)}
                        onChange={(e) => handleSelectionChange(user._id, e.target.checked)}
                        disabled={pendingStatus}
                      />
                    </td>
                    <td>
                      <div className="user-info">
                        <strong>{user.name}</strong>
                        {user.phone && <span className="user-phone">{user.phone}</span>}
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>{user.batch || "—"}</td>
                    <td>{user.branch || "—"}</td>
                    <td>{getStatusBadge(user.status, pendingStatus)}</td>
                    <td>{getMembershipBadge(user.membershipType, user.lifeMemberId)}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          href={`/admin/alumni/${user._id}`}
                          className="btn btn-sm btn-secondary"
                          disabled={pendingStatus}
                        >
                          View/Edit
                        </Link>
                        {user.status !== "approved" && !pendingStatus && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => openDialog("approve", user._id, user.name)}
                          >
                            Approve
                          </button>
                        )}
                        {user.status !== "rejected" && !pendingStatus && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => openDialog("reject", user._id, user.name)}
                          >
                            Reject
                          </button>
                        )}
                        {!pendingStatus && (
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => handleMembershipToggle(user)}
                          >
                            {user.membershipType === "life" ? "Remove Life" : "Make Life"}
                          </button>
                        )}
                        {!pendingStatus && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => openDialog("delete", user._id, user.name)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination.pages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page <= 1}
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page >= pagination.pages}
          >
            Next
          </button>
        </div>
      )}

      {/* Dialogs */}
      {(dialogState.type === "approve" || dialogState.type === "reject" || dialogState.type === "delete" || dialogState.type === "membership" || dialogState.type === "bulk-approve" || dialogState.type === "bulk-reject") && (
        <dialog className="confirm-dialog" open>
          <form method="dialog">
            <div className="dialog-content">
              {dialogState.type === "approve" && (
                <>
                  <h3>Approve {dialogState.userName}?</h3>
                  <p>This will approve their registration and send a welcome email.</p>
                </>
              )}
              {dialogState.type === "reject" && (
                <>
                  <h3>Reject {dialogState.userName}?</h3>
                  <p>This will reject their registration. You can provide an optional reason.</p>
                  <label>
                    Reason (optional):
                    <textarea
                      value={dialogState.reason}
                      onChange={(e) => setDialogState(prev => ({ ...prev, reason: e.target.value }))}
                      rows={3}
                      placeholder="Enter rejection reason..."
                    />
                  </label>
                </>
              )}
              {dialogState.type === "delete" && (
                <>
                  <h3>Delete {dialogState.userName}?</h3>
                  <p className="danger">This action cannot be undone. Their profile photo will also be deleted.</p>
                </>
              )}
              {dialogState.type === "membership" && (
                <>
                  {dialogState.lifeMemberId ? (
                    <>
                      <h3>Remove Life Membership from {dialogState.userName}?</h3>
                      <p>This will change their membership to General and remove their Life Member ID.</p>
                    </>
                  ) : (
                    <>
                      <h3>Make {dialogState.userName} a Life Member?</h3>
                      <p>Life membership requires a unique Life Member ID.</p>
                      <label>
                        Life Member ID <span className="required">*</span>:
                        <input
                          type="text"
                          value={dialogState.lifeMemberId}
                          onChange={(e) => setDialogState(prev => ({ ...prev, lifeMemberId: e.target.value }))}
                          placeholder="Enter unique Life Member ID"
                          required
                        />
                      </label>
                    </>
                  )}
                </>
              )}
              {dialogState.type === "bulk-approve" && (
                <>
                  <h3>Approve {selectedIds.size} selected alumni?</h3>
                  <p>This will approve all selected registrations and send welcome emails.</p>
                </>
              )}
              {dialogState.type === "bulk-reject" && (
                <>
                  <h3>Reject {selectedIds.size} selected alumni?</h3>
                  <p>This will reject all selected registrations.</p>
                  <label>
                    Reason (optional):
                    <textarea
                      value={dialogState.reason}
                      onChange={(e) => setDialogState(prev => ({ ...prev, reason: e.target.value }))}
                      rows={3}
                      placeholder="Enter rejection reason..."
                    />
                  </label>
                </>
              )}
            </div>
            <div className="dialog-actions">
              <button className="btn btn-secondary" onClick={closeDialog}>Cancel</button>
              {dialogState.type === "approve" && <button className="btn btn-primary" onClick={handleDialogConfirm}>Approve</button>}
              {dialogState.type === "reject" && <button className="btn btn-danger" onClick={handleDialogConfirm}>Reject</button>}
              {dialogState.type === "delete" && <button className="btn btn-danger" onClick={handleDialogConfirm}>Delete</button>}
              {dialogState.type === "membership" && dialogState.lifeMemberId && (
                <button className="btn btn-danger" onClick={handleDialogConfirm}>Remove Life Membership</button>
              )}
              {dialogState.type === "membership" && !dialogState.lifeMemberId && (
                <button className="btn btn-primary" onClick={handleDialogConfirm} disabled={!dialogState.lifeMemberId.trim()}>Grant Life Membership</button>
              )}
              {dialogState.type === "bulk-approve" && <button className="btn btn-primary" onClick={() => handleBulkAction("approve")} disabled={bulkActionLoading}>Approve All</button>}
              {dialogState.type === "bulk-reject" && <button className="btn btn-danger" onClick={() => handleBulkAction("reject")} disabled={bulkActionLoading}>Reject All</button>}
            </div>
          </form>
        </dialog>
      )}

      <style jsx>{`
        .admin-alumni {
          max-width: 1400px;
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
        .total-count {
          color: var(--muted-ink);
          font-size: 14px;
        }
        .status-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
          flex-wrap: wrap;
          align-items: center;
        }
        .status-tab {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border: 1px solid var(--border);
          border-radius: 8px;
          background: var(--w);
          color: var(--ink);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .status-tab:hover {
          border-color: var(--primary);
          background: var(--muted);
        }
        .status-tab.active {
          background: var(--primary);
          border-color: var(--primary);
          color: #fff;
        }
        .status-tab.active .tab-count {
          background: rgba(255,255,255,0.2);
          color: #fff;
        }
        .tab-count {
          background: var(--muted);
          color: var(--muted-ink);
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 11px;
          font-weight: 600;
        }
        .tab-divider {
          width: 1px;
          height: 24px;
          background: var(--border);
          margin: 0 8px;
        }
        .life-count {
          font-size: 13px;
          color: var(--muted-ink);
          margin-left: auto;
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
        .search-group {
          flex: 2;
          min-width: 280px;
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
        .bulk-actions-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: #fef3c7;
          border: 1px solid #fcd34d;
          border-radius: 8px;
          margin-bottom: 16px;
          color: #92400e;
          font-size: 14px;
          font-weight: 500;
        }
        .bulk-buttons {
          display: flex;
          gap: 8px;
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
        .user-info strong {
          display: block;
          color: var(--ink);
        }
        .user-phone {
          font-size: 12px;
          color: var(--muted-ink);
          font-weight: 400;
        }
        .role-badge, .status-badge, .membership-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-approved { background: #dcfce7; color: #166534; }
        .status-rejected { background: #fee2e2; color: #991b1b; }
        .status-badge.pending-action { opacity: 0.7; }
        .membership-general { background: #e5e7eb; color: #374151; }
        .membership-life { background: #fef3c7; color: #92400e; }
        .life-member-id { font-weight: 400; opacity: 0.8; }
        .action-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;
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
        /* Dialog Styles */
        .confirm-dialog {
          border: none;
          border-radius: 12px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.15);
          max-width: 480px;
          width: 90%;
          padding: 0;
        }
        .confirm-dialog::backdrop {
          background: rgba(0,0,0,0.4);
        }
        .dialog-content {
          padding: 24px;
        }
        .dialog-content h3 {
          margin: 0 0 12px;
          font-size: 18px;
          font-weight: 600;
        }
        .dialog-content p {
          margin: 0 0 16px;
          color: var(--muted-ink);
          font-size: 14px;
          line-height: 1.5;
        }
        .dialog-content p.danger {
          color: #ef4444;
          font-weight: 500;
        }
        .dialog-content label {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
        }
        .dialog-content textarea,
        .dialog-content input {
          padding: 10px 12px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          background: var(--w);
          color: var(--ink);
        }
        .dialog-content textarea:focus,
        .dialog-content input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.15);
        }
        .required {
          color: #ef4444;
        }
        .dialog-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 16px 24px;
          border-top: 1px solid var(--border);
          background: var(--muted);
          border-radius: 0 0 12px 12px;
        }
      `}</style>
    </div>
  );
}