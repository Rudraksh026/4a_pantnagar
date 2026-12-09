"use client";

import { useEffect, useState, useCallback } from "react";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { Search, ChevronLeft, ChevronRight, Filter, X, Download, Calendar, User } from "lucide-react";
import "../../components/dashboard/shell.css";

const ACTION_GROUPS = [
  { value: "alumni", label: "Alumni Actions", actions: ["alumni_create", "alumni_update", "alumni_delete", "alumni_approve", "alumni_reject", "alumni_bulk_approve", "alumni_bulk_reject", "alumni_life_approve", "alumni_life_reject", "alumni_membership_update"] },
  { value: "news", label: "News", actions: ["news_create", "news_update", "news_delete", "news_publish", "news_unpublish"] },
  { value: "events", label: "Events", actions: ["event_create", "event_update", "event_delete"] },
  { value: "albums", label: "Albums", actions: ["album_create", "album_update", "album_delete"] },
  { value: "videos", label: "Videos", actions: ["video_create", "video_update", "video_delete"] },
  { value: "banners", label: "Banners", actions: ["banner_create", "banner_update", "banner_delete"] },
  { value: "navigation", label: "Navigation", actions: ["nav_create", "nav_update", "nav_delete"] },
  { value: "pages", label: "Pages", actions: ["page_create", "page_update", "page_delete"] },
  { value: "settings", label: "Settings", actions: ["settings_update"] },
  { value: "export", label: "Exports", actions: ["alumni_export"] },
];

export default function ActivityPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, pages: 0 });
  const [filters, setFilters] = useState({
    action: "",
    dateFrom: "",
    dateTo: "",
    adminId: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [admins, setAdmins] = useState([]);

  const fetchAdmins = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/activity/admins", { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setAdmins(data.admins || []);
      }
    } catch {
      // Ignore
    }
  }, []);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      if (filters.action) params.set("action", filters.action);
      if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
      if (filters.dateTo) params.set("dateTo", filters.dateTo);
      if (filters.adminId) params.set("adminId", filters.adminId);

      const res = await fetch(`/api/admin/activity?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setLogs(data.items || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          pages: data.pages || 0,
        }));
      } else {
        setError(data.error || "Failed to load activity logs");
      }
    } catch (err) {
      setError("Failed to load activity logs");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const clearFilters = () => {
    setFilters({ action: "", dateFrom: "", dateTo: "", adminId: "" });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const hasActiveFilters = filters.action || filters.dateFrom || filters.dateTo || filters.adminId;

  const formatAction = (action) => {
    return action
      .split("_")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const getActionColor = (action) => {
    if (action.includes("create") || action.includes("approve") || action.includes("publish")) return "green";
    if (action.includes("update")) return "blue";
    if (action.includes("delete") || action.includes("reject") || action.includes("unpublish")) return "red";
    if (action.includes("export")) return "purple";
    return "gray";
  };

  const exportCSV = async () => {
    try {
      const params = new URLSearchParams({
        action: filters.action || "",
        dateFrom: filters.dateFrom || "",
        dateTo: filters.dateTo || "",
        adminId: filters.adminId || "",
      });
      const res = await fetch(`/api/admin/activity/export?${params}`, { credentials: "include" });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `activity-logs-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to export");
      }
    } catch {
      setError("Failed to export");
    }
  };

  if (loading && logs.length === 0) {
    return (
      <div className="shell-container">
        <PageHeader title="Activity Log" subtitle="Track all admin actions" />
        <Card>
          <div className="skeleton" style={{ height: "400px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shell-container">
        <PageHeader title="Activity Log" subtitle="Track all admin actions" />
        <div className="shell-statusbanner rejected">{error}</div>
      </div>
    );
  }

  return (
    <div className="shell-container">
      <PageHeader
        title="Activity Log"
        subtitle={`${pagination.total} log entries`}
        action={
          <PillButton variant="gray" icon={<Download width="16" height="16" strokeWidth={2} />} onClick={exportCSV}>
            Export CSV
          </PillButton>
        }
      />

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      {/* Filters */}
      <Card>
        <div className="filters-header">
          <div className="filter-group action-filter-group">
            <select
              value={filters.action}
              onChange={(e) => handleFilterChange("action", e.target.value)}
              className="shell-select"
            >
              <option value="">All Actions</option>
              {ACTION_GROUPS.map(group => (
                <optgroup key={group.value} label={group.label}>
                  {group.actions.map(action => (
                    <option key={action} value={action}>{formatAction(action)}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
              className="shell-select"
              style={{ padding: "10px 14px" }}
            />
          </div>
          <div className="filter-group">
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange("dateTo", e.target.value)}
              className="shell-select"
              style={{ padding: "10px 14px" }}
            />
          </div>
          <div className="filter-group">
            <select
              value={filters.adminId}
              onChange={(e) => handleFilterChange("adminId", e.target.value)}
              className="shell-select"
            >
              <option value="">All Admins</option>
              {admins.map(admin => (
                <option key={admin._id} value={admin._id}>{admin.name} ({admin.email})</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`shell-pillbtn ${hasActiveFilters ? "blue" : "gray"} ${showFilters ? "active" : ""}`}
            >
              <Filter width="16" height="16" strokeWidth={2} />
              <span>Filters</span>
              {hasActiveFilters && <span className="filter-badge">{[filters.action, filters.dateFrom, filters.dateTo, filters.adminId].filter(Boolean).length}</span>}
            </button>
          </div>
        </div>
      </Card>

      {/* Activity Table */}
      <Card>
        {logs.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9l2 2 4-4" />
            </svg>
            <h3 className="empty-title">No Activity Logs</h3>
            <p className="empty-text">No activity matches your current filters.</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Admin</th>
                    <th>Action</th>
                    <th>Target</th>
                    <th>Details</th>
                    <th>IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="datetime-cell">
                        <time dateTime={log.createdAt}>
                          {new Date(log.createdAt).toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </time>
                      </td>
                      <td>
                        <div className="admin-cell">
                          <div className="admin-avatar">
                            {log.admin?.name ? log.admin.name.charAt(0).toUpperCase() : "?"}
                          </div>
                          <div className="admin-info">
                            <span className="admin-name">{log.admin?.name || "Unknown"}</span>
                            <span className="admin-email">{log.admin?.email || ""}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`action-badge ${getActionColor(log.action)}`}>
                          {formatAction(log.action)}
                        </span>
                      </td>
                      <td className="target-cell">
                        {log.targetType && log.targetId && (
                          <span className="target-info">
                            <span className="target-type">{log.targetType}</span>
                            <span className="target-id">#{log.targetId.slice(-8)}</span>
                          </span>
                        )}
                        {!log.targetType && <span className="text-muted">—</span>}
                      </td>
                      <td className="details-cell">
                        <pre className="details-pre">{log.details ? JSON.stringify(log.details, null, 2) : "—"}</pre>
                      </td>
                      <td className="ip-cell">{log.ipAddress || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="shell-pillbtn gray sm"
                >
                  <ChevronLeft width="14" height="14" strokeWidth={2} />
                  Previous
                </button>
                <span className="pagination-info">
                  Page {pagination.page} of {pagination.pages} ({pagination.total} total)
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className="shell-pillbtn gray sm"
                >
                  Next
                  <ChevronRight width="14" height="14" strokeWidth={2} />
                </button>
              </div>
            )}
          </>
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
        .filters-header {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          align-items: center;
          padding: 16px;
        }
        .filter-group {
          min-width: 160px;
        }
        .action-filter-group {
          flex: 1;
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
        .filter-badge {
          background: var(--shell-primary);
          color: white;
          font-size: 10px;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 10px;
          margin-left: 6px;
        }
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          text-align: center;
          color: var(--shell-muted);
        }
        .empty-icon {
          width: 64px;
          height: 64px;
          margin-bottom: 16px;
          opacity: 0.5;
        }
        .empty-title {
          margin: 0 0 8px;
          font-size: 18px;
          font-weight: 600;
          color: var(--shell-ink);
        }
        .empty-text {
          margin: 0;
          font-size: 14px;
        }
        .table-container {
          overflow-x: auto;
          padding: 16px;
        }
        .activity-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .activity-table th {
          text-align: left;
          padding: 12px 16px;
          font-weight: 600;
          color: var(--shell-muted);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid var(--shell-border);
          white-space: nowrap;
        }
        .activity-table td {
          padding: 12px 16px;
          border-bottom: 1px solid var(--shell-border);
          vertical-align: top;
        }
        .activity-table tr:last-child td {
          border-bottom: none;
        }
        .activity-table tr:hover td {
          background: var(--shell-bg);
        }
        .datetime-cell {
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
        }
        .admin-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .admin-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--shell-primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
        }
        .admin-info {
          display: flex;
          flex-direction: column;
        }
        .admin-name {
          font-weight: 500;
          color: var(--shell-ink);
        }
        .admin-email {
          font-size: 11px;
          color: var(--shell-muted);
        }
        .action-badge {
          display: inline-block;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 600;
          text-transform: capitalize;
        }
        .action-badge.green { background: #dcfce7; color: #166534; }
        .action-badge.blue { background: #dbeafe; color: #1e40af; }
        .action-badge.red { background: #fee2e2; color: #991b1b; }
        .action-badge.purple { background: #f3e8ff; color: #7c3aed; }
        .action-badge.gray { background: var(--shell-bg); color: var(--shell-muted); }
        .target-cell {
          min-width: 120px;
        }
        .target-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .target-type {
          font-size: 11px;
          color: var(--shell-muted);
          text-transform: capitalize;
        }
        .target-id {
          font-family: monospace;
          font-size: 12px;
          color: var(--shell-ink);
        }
        .text-muted {
          color: var(--shell-muted);
        }
        .details-cell {
          max-width: 300px;
        }
        .details-pre {
          margin: 0;
          font-size: 11px;
          font-family: monospace;
          color: var(--shell-muted);
          white-space: pre-wrap;
          word-break: break-word;
          max-height: 80px;
          overflow: auto;
        }
        .ip-cell {
          font-family: monospace;
          font-size: 12px;
          color: var(--shell-muted);
          white-space: nowrap;
        }
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding: 16px;
          border-top: 1px solid var(--shell-border);
        }
        .pagination-info {
          color: var(--shell-muted);
          font-size: 14px;
        }

        @media (max-width: 900px) {
          .details-cell {
            display: none;
          }
        }
        @media (max-width: 600px) {
          .filters-header {
            flex-direction: column;
            align-items: stretch;
          }
          .filter-group {
            width: 100%;
          }
          .activity-table th,
          .activity-table td {
            padding: 8px 12px;
          }
          .target-cell, .ip-cell {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}