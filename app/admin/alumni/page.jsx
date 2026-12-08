"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { Search, ChevronLeft, ChevronRight, Plus, X, Check, Loader2, Filter, Download } from "lucide-react";
import "../../components/dashboard/shell.css";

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
          body = { membershipType: "life", lifeMemberId: lifeMemberId.trim() };
        } else {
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
        fetchAlumni();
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
    const variant = { pending: "warning", approved: "success", rejected: "danger" };
    return (
      <span className={`shell-badge shell-badge-${variant[status]} ${pending ? "pending-action" : ""}`}>
        {pending ? "Updating..." : labels[status] || status}
      </span>
    );
  };

  const getMembershipBadge = (type, lifeMemberId) => {
    return (
      <span className={`shell-badge shell-badge-${type === "life" ? "warning" : "gray"}`}>
        {type === "life" ? "Life Member" : "General"}
        {type === "life" && lifeMemberId && <span className="life-member-id"> ({lifeMemberId})</span>}
      </span>
    );
  };

  if (loading && alumni.length === 0) {
    return (
      <div className="admin-alumni">
        <PageHeader title="Alumni Management" subtitle={`${counts.all} total alumni`} />
        <Card>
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
        </Card>
      </div>
    );
  }

  return (
    <div className="admin-alumni">
      <PageHeader title="Alumni Management" subtitle={`${pagination.total} total alumni`} />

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

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        <div className="filters-bar">
          <div className="filter-group search-group">
            <div className="shell-search-input">
              <Search className="shell-search-icon" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search name, email, or phone..."
                value={filters.q}
                onChange={(e) => handleFilterChange("q", e.target.value)}
                aria-label="Search alumni"
              />
            </div>
          </div>
          <div className="filter-group">
            <select value={filters.membershipType} onChange={(e) => handleFilterChange("membershipType", e.target.value)} className="shell-select">
              {MEMBERSHIP_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <select value={filters.batch} onChange={(e) => handleFilterChange("batch", e.target.value)} className="shell-select">
              {BATCH_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <select value={filters.sort} onChange={(e) => handleFilterChange("sort", e.target.value)} className="shell-select">
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="name">Name (A-Z)</option>
              <option value="-name">Name (Z-A)</option>
            </select>
          </div>
        </div>
      </Card>

      {selectedIds.size > 0 && (
        <div className="bulk-actions-bar">
          <span>{selectedIds.size} selected</span>
          <div className="bulk-buttons">
            <PillButton
              variant="blue"
              onClick={() => {
                openDialog("bulk-approve", null, null);
                setDialogState(prev => ({ ...prev, type: "bulk-approve" }));
              }}
              disabled={bulkActionLoading}
              icon={<Check width="16" height="16" strokeWidth={2} />}
            >
              Approve Selected
            </PillButton>
            <PillButton
              variant="red"
              onClick={() => {
                openDialog("bulk-reject", null, null);
                setDialogState(prev => ({ ...prev, type: "bulk-reject" }));
              }}
              disabled={bulkActionLoading}
              icon={<X width="16" height="16" strokeWidth={2} />}
            >
              Reject Selected
            </PillButton>
            <PillButton
              variant="gray"
              onClick={() => setSelectedIds(new Set())}
              icon={<X width="16" height="16" strokeWidth={2} />}
            >
              Clear Selection
            </PillButton>
          </div>
        </div>
      )}

      <Card>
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
                            className="shell-pillbtn gray"
                            disabled={pendingStatus}
                          >
                            View/Edit
                          </Link>
                          {user.status !== "approved" && !pendingStatus && (
                            <PillButton
                              variant="blue"
                              size="sm"
                              onClick={() => openDialog("approve", user._id, user.name)}
                              icon={<Check width="14" height="14" strokeWidth={2} />}
                            >
                              Approve
                            </PillButton>
                          )}
                          {user.status !== "rejected" && !pendingStatus && (
                            <PillButton
                              variant="red"
                              size="sm"
                              onClick={() => openDialog("reject", user._id, user.name)}
                              icon={<X width="14" height="14" strokeWidth={2} />}
                            >
                              Reject
                            </PillButton>
                          )}
                          {!pendingStatus && (
                            <PillButton
                              variant="gray"
                              size="sm"
                              onClick={() => handleMembershipToggle(user)}
                            >
                              {user.membershipType === "life" ? "Remove Life" : "Make Life"}
                            </PillButton>
                          )}
                          {!pendingStatus && (
                            <PillButton
                              variant="red"
                              size="sm"
                              onClick={() => openDialog("delete", user._id, user.name)}
                              icon={<X width="14" height="14" strokeWidth={2} />}
                            >
                              Delete
                            </PillButton>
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
      </Card>

      {pagination.pages > 1 && (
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
            Page {pagination.page} of {pagination.pages}
          </span>
          <PillButton
            variant="gray"
            size="sm"
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page >= pagination.pages}
            icon={<ChevronRight width="14" height="14" strokeWidth={2} />}
          >
            Next
          </PillButton>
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
                      className="shell-textarea"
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
                          className="shell-input"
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
                      className="shell-textarea"
                    />
                  </label>
                </>
              )}
            </div>
            <div className="dialog-actions">
              <PillButton variant="gray" onClick={closeDialog}>Cancel</PillButton>
              {dialogState.type === "approve" && <PillButton variant="blue" onClick={handleDialogConfirm}>Approve</PillButton>}
              {dialogState.type === "reject" && <PillButton variant="red" onClick={handleDialogConfirm}>Reject</PillButton>}
              {dialogState.type === "delete" && <PillButton variant="red" onClick={handleDialogConfirm}>Delete</PillButton>}
              {dialogState.type === "membership" && dialogState.lifeMemberId && (
                <PillButton variant="red" onClick={handleDialogConfirm}>Remove Life Membership</PillButton>
              )}
              {dialogState.type === "membership" && !dialogState.lifeMemberId && (
                <PillButton variant="blue" onClick={handleDialogConfirm} disabled={!dialogState.lifeMemberId.trim()}>Grant Life Membership</PillButton>
              )}
              {dialogState.type === "bulk-approve" && <PillButton variant="blue" onClick={() => handleBulkAction("approve")} disabled={bulkActionLoading} loading={bulkActionLoading}>Approve All</PillButton>}
              {dialogState.type === "bulk-reject" && <PillButton variant="red" onClick={() => handleBulkAction("reject")} disabled={bulkActionLoading} loading={bulkActionLoading}>Reject All</PillButton>}
            </div>
          </form>
        </dialog>
      )}

      <style jsx>{`
        .admin-alumni {
          max-width: 1400px;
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
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          background: var(--shell-card);
          color: var(--shell-ink);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .status-tab:hover {
          border-color: var(--shell-primary);
          background: var(--shell-bg);
        }
        .status-tab.active {
          background: var(--shell-primary);
          border-color: var(--shell-primary);
          color: #fff;
        }
        .status-tab.active .tab-count {
          background: rgba(255,255,255,0.2);
          color: #fff;
        }
        .tab-count {
          background: var(--shell-border);
          color: var(--shell-muted);
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 11px;
          font-weight: 600;
        }
        .tab-divider {
          width: 1px;
          height: 24px;
          background: var(--shell-border);
          margin: 0 8px;
        }
        .life-count {
          font-size: 13px;
          color: var(--shell-muted);
          margin-left: auto;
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
          overflow-x: auto;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th, td {
          padding: 14px 16px;
          text-align: left;
          border-bottom: 1px solid var(--shell-border);
        }
        th {
          background: var(--shell-bg);
          font-weight: 600;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--shell-muted);
        }
        td {
          font-size: 14px;
        }
        tr:last-child td {
          border-bottom: none;
        }
        tr:hover td {
          background: var(--shell-bg);
        }
        .empty-state {
          text-align: center;
          color: var(--shell-muted);
          padding: 48px !important;
        }
        .user-info strong {
          display: block;
          color: var(--shell-ink);
        }
        .user-phone {
          font-size: 12px;
          color: var(--shell-muted);
          font-weight: 400;
        }
        .shell-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }
        .shell-badge-warning { background: #fef3c7; color: #92400e; }
        .shell-badge-success { background: #dcfce7; color: #166534; }
        .shell-badge-danger { background: #fee2e2; color: #991b1b; }
        .shell-badge-gray { background: #e5e7eb; color: #374151; }
        .shell-badge.pending-action { opacity: 0.7; }
        .life-member-id { font-weight: 400; opacity: 0.8; }
        .action-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;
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
          color: var(--shell-muted);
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
        .shell-input, .shell-textarea {
          padding: 10px 12px;
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          background: var(--shell-card);
          color: var(--shell-ink);
        }
        .shell-input:focus, .shell-textarea:focus {
          outline: none;
          border-color: var(--shell-primary);
          box-shadow: 0 0 0 3px rgba(var(--shell-primary-rgb), 0.15);
        }
        .required {
          color: #ef4444;
        }
        .dialog-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 16px 24px;
          border-top: 1px solid var(--shell-border);
          background: var(--shell-bg);
          border-radius: 0 0 12px 12px;
        }
      `}</style>
    </div>
  );
}