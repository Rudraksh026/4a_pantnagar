"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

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
        // Revert optimistic update
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, status: u.status } : u));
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
    const labels = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
    return (
      <span className={`status-badge status-${status} ${pending ? "pending-action" : ""}`}>
        {pending ? "Updating..." : labels[status] || status}
      </span>
    );
  };

  if (loading && users.length === 0) {
    return (
      <div className="admin-users">
        <div className="page-header">
          <h1>Users</h1>
        </div>
        <div className="table-container">
          <table>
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
      </div>
    );
  }

  return (
    <div className="admin-users">
      <div className="page-header">
        <h1>Users</h1>
        <div className="header-actions">
          <span className="total-count">{pagination.total} total users</span>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="filters-bar">
        <div className="filter-group">
          <input
            type="search"
            placeholder="Search name or email..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-group">
          <select value={filters.status} onChange={(e) => handleFilterChange("status", e.target.value)}>
            {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <select value={filters.role} onChange={(e) => handleFilterChange("role", e.target.value)}>
            {ROLE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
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

      <div className="table-container">
        <table>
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
                      <span className={`role-badge role-${user.role}`}>
                        {user.role === "admin" ? "Admin" : "Alumni"}
                      </span>
                    </td>
                    <td>{getStatusBadge(user.status, pendingStatus)}</td>
                    <td>
                      <span className={`membership-badge membership-${user.membershipType}`}>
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
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => handleStatusChange(user._id, "approved")}
                            disabled={!!pendingStatus}
                          >
                            Approve
                          </button>
                        )}
                        {user.status !== "rejected" && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => {
                              const reason = prompt("Rejection reason (optional):");
                              if (reason !== null) handleStatusChange(user._id, "rejected");
                            }}
                            disabled={!!pendingStatus}
                          >
                            Reject
                          </button>
                        )}
                        {user.status !== "pending" && (
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => handleStatusChange(user._id, "pending")}
                            disabled={!!pendingStatus}
                          >
                            Set Pending
                          </button>
                        )}
                        <select
                          value={user.membershipType}
                          onChange={(e) => handleMembershipChange(user._id, e.target.value)}
                          className="membership-select"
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
            Page {pagination.page} of {pagination.totalPages}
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

      <style jsx>{`
        .admin-users {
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
        .role-admin { background: #fef3c7; color: #92400e; }
        .role-alumni { background: #dbeafe; color: #1e40af; }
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
        .membership-select {
          padding: 6px 10px;
          font-size: 12px;
          border-radius: 6px;
          border: 1px solid var(--border);
          background: var(--w);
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
      `}</style>
    </div>
  );
}