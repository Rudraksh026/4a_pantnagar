"use client";

import { useState, useEffect, useCallback } from "react";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import "../../components/dashboard/shell.css";

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const ROLE_OPTIONS = [
  { value: "", label: "All Roles" },
  { value: "alumni", label: "Alumni" },
  { value: "admin", label: "Admin" },
];

const STATUS_LABELS = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
const STATUS_COLORS = {
  pending: { bg: "#fef3c7", text: "#92400e" },
  approved: { bg: "#dcfce7", text: "#166534" },
  rejected: { bg: "#fee2e2", text: "#991b1b" },
};
const ROLE_COLORS = {
  admin: { bg: "#fef3c7", text: "#92400e" },
  alumni: { bg: "#dbeafe", text: "#1e40af" },
};
const MEMBERSHIP_COLORS = {
  general: { bg: "#e5e7eb", text: "#374151" },
  life: { bg: "#fef3c7", text: "#92400e" },
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ status: "", role: "", search: "", sort: "-createdAt" });
  const [pendingActions, setPendingActions] = useState({});

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sort: filters.sort,
      });
      if (filters.status) params.set("status", filters.status);
      if (filters.role) params.set("role", filters.role);
      if (filters.search) params.set("search", filters.search);

      const res = await fetch(`/api/admin/users?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setUsers(data.users || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          totalPages: data.totalPages || 0,
        }));
      } else {
        setError(data.error || "Failed to load users");
      }
    } catch (err) {
      setError("Failed to load users");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleStatusChange = async (userId, newStatus) => {
    setPendingActions(prev => ({ ...prev, [userId]: newStatus }));
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(prev => prev.map(u => u._id === userId ? data.user : u));
      } else {
        setError(data.error || "Failed to update user");
      }
    } catch (err) {
      setError("Failed to update user");
      console.error(err);
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    }
  };

  const handleMembershipChange = async (userId, membershipType) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ membershipType }),
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(prev => prev.map(u => u._id === userId ? data.user : u));
      } else {
        setError(data.error || "Failed to update membership");
      }
    } catch (err) {
      setError("Failed to update membership");
      console.error(err);
    }
  };

  const getStatusBadge = (status, pending) => {
    const colors = STATUS_COLORS[status] || { bg: "#e5e7eb", text: "#374151" };
    return (
      <span className={`shell-badge ${pending ? "pending-action" : ""}`} style={{ background: colors.bg, color: colors.text }}>
        {pending ? "Updating..." : STATUS_LABELS[status] || status}
      </span>
    );
  };

  if (loading && users.length === 0) {
    return (
      <div className="admin-users">
        <PageHeader title="Users" subtitle="Manage user accounts" />
        <Card>
          <div className="table-container">
            <table className="shell-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Batch</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Membership</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    <td><div className="skeleton" style={{ width: "120px", height: "16px" }} /></td>
                    <td><div className="skeleton" style={{ width: "180px", height: "16px" }} /></td>
                    <td><div className="skeleton" style={{ width: "60px", height: "16px" }} /></td>
                    <td><div className="skeleton" style={{ width: "80px", height: "16px" }} /></td>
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
    <div className="admin-users">
      <PageHeader
        title="Users"
        subtitle="Manage user accounts"
      >
        <span className="total-count">{pagination.total} total users</span>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        <div className="filters-bar">
          <div className="filter-group search-group">
            <div className="shell-search-input">
              <Search className="shell-search-icon" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search name or email..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                aria-label="Search users"
              />
            </div>
          </div>
          <div className="filter-group">
            <select value={filters.status} onChange={(e) => handleFilterChange("status", e.target.value)} className="shell-select">
              {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <select value={filters.role} onChange={(e) => handleFilterChange("role", e.target.value)} className="shell-select">
              {ROLE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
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

      <Card>
        <div className="table-container">
          <table className="shell-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Batch</th>
                <th>Role</th>
                <th>Status</th>
                <th>Membership</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-state">No users found</td>
                </tr>
              ) : (
                users.map((user) => {
                  const pendingStatus = pendingActions[user._id];
                  return (
                    <tr key={user._id}>
                      <td>
                        <div className="user-info">
                          <strong>{user.name}</strong>
                          {user.phone && <span className="user-phone">{user.phone}</span>}
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>{user.batch || "—"}</td>
                      <td>
                        <span className="shell-badge" style={{
                          background: ROLE_COLORS[user.role]?.bg || "#e5e7eb",
                          color: ROLE_COLORS[user.role]?.text || "#374151"
                        }}>
                          {user.role === "admin" ? "Admin" : "Alumni"}
                        </span>
                      </td>
                      <td>{getStatusBadge(user.status, pendingStatus)}</td>
                      <td>
                        <span className="shell-badge" style={{
                          background: MEMBERSHIP_COLORS[user.membershipType]?.bg || "#e5e7eb",
                          color: MEMBERSHIP_COLORS[user.membershipType]?.text || "#374151"
                        }}>
                          {user.membershipType === "life" ? "Life Member" : "General"}
                          {user.membershipType === "life" && user.lifeMemberId && (
                            <span className="life-member-id"> ({user.lifeMemberId})</span>
                          )}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="action-buttons">
                          {user.status !== "approved" && (
                            <PillButton
                              variant="blue"
                              size="sm"
                              onClick={() => handleStatusChange(user._id, "approved")}
                              disabled={!!pendingStatus}
                            >
                              Approve
                            </PillButton>
                          )}
                          {user.status !== "rejected" && (
                            <PillButton
                              variant="red"
                              size="sm"
                              onClick={() => {
                                const reason = prompt("Rejection reason (optional):");
                                if (reason !== null) handleStatusChange(user._id, "rejected");
                              }}
                              disabled={!!pendingStatus}
                            >
                              Reject
                            </PillButton>
                          )}
                          {user.status !== "pending" && (
                            <PillButton
                              variant="gray"
                              size="sm"
                              onClick={() => handleStatusChange(user._id, "pending")}
                              disabled={!!pendingStatus}
                            >
                              Set Pending
                            </PillButton>
                          )}
                          <select
                            value={user.membershipType}
                            onChange={(e) => handleMembershipChange(user._id, e.target.value)}
                            className="shell-select membership-select"
                            disabled={pendingActions[user._id]}
                          >
                            <option value="general">General</option>
                            <option value="life">Life Member</option>
                          </select>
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
            Page {pagination.page} of {pagination.totalPages}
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

      <style jsx>{`
        .admin-users {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .total-count {
          color: var(--shell-muted);
          font-size: 14px;
          font-weight: 400;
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
        .shell-badge.pending-action { opacity: 0.7; }
        .life-member-id { font-weight: 400; opacity: 0.8; }
        .action-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;
        }
        .membership-select {
          padding: 6px 10px;
          font-size: 12px;
          min-width: 130px;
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
      `}</style>
    </div>
  );
}