"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const STAT_CARDS = [
  { label: "Total Alumni", key: "totalAlumni", icon: "👥", href: "/admin/alumni" },
  { label: "Pending Approval", key: "pendingAlumni", icon: "⏳", href: "/admin/alumni?status=pending" },
  { label: "Approved", key: "approvedAlumni", icon: "✅", href: "/admin/alumni?status=approved" },
  { label: "Life Members", key: "lifeMembers", icon: "🎖️", href: "/admin/alumni?membershipType=life" },
];

export default function AdminOverview() {
  const [stats, setStats] = useState({
    totalAlumni: 0,
    pendingAlumni: 0,
    approvedAlumni: 0,
    rejectedAlumni: 0,
    lifeMembers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/admin/alumni?limit=1", { credentials: "include" });
        const data = await res.json();
        if (res.ok) {
          setStats({
            totalAlumni: data.counts?.all || 0,
            pendingAlumni: data.counts?.pending || 0,
            approvedAlumni: data.counts?.approved || 0,
            rejectedAlumni: data.counts?.rejected || 0,
            lifeMembers: data.counts?.life || 0,
          });
        } else {
          setError("Failed to load dashboard stats");
        }
      } catch (err) {
        setError("Failed to load dashboard stats");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="admin-overview">
        <div className="stats-grid">
          {STAT_CARDS.map((card) => (
            <div key={card.key} className="stat-card loading">
              <div className="stat-icon">{card.icon}</div>
              <div className="stat-value skeleton">—</div>
              <div className="stat-label">{card.label}</div>
            </div>
          ))}
        </div>
        <div className="quick-actions loading">
          <div className="section-header skeleton"></div>
          <div className="action-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="action-card skeleton"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-overview">
      <div className="stats-grid">
        {STAT_CARDS.map((card) => (
          <Link key={card.key} href={card.href} className="stat-card">
            <div className="stat-icon">{card.icon}</div>
            <div className="stat-value">{stats[card.key] ?? 0}</div>
            <div className="stat-label">{card.label}</div>
          </Link>
        ))}
      </div>

      <div className="quick-actions">
        <div className="section-header">
          <h2>Quick Actions</h2>
        </div>
        <div className="action-grid">
          <Link href="/admin/alumni?status=pending" className="action-card">
            <div className="action-icon">⏳</div>
            <div className="action-content">
              <h3>Review Pending Alumni</h3>
              <p>{stats.pendingAlumni} alumni awaiting approval</p>
            </div>
          </Link>
          <Link href="/admin/alumni" className="action-card">
            <div className="action-icon">👥</div>
            <div className="action-content">
              <h3>Manage All Alumni</h3>
              <p>{stats.totalAlumni} total registered alumni</p>
            </div>
          </Link>
          <Link href="/admin/alumni?membershipType=life" className="action-card">
            <div className="action-icon">🎖️</div>
            <div className="action-content">
              <h3>Life Members</h3>
              <p>{stats.lifeMembers} alumni with life membership</p>
            </div>
          </Link>
        </div>
      </div>

      <div className="recent-section">
        <div className="section-header">
          <h2>Recent Registrations</h2>
          <Link href="/admin/alumni" className="view-all">View all alumni →</Link>
        </div>
        <RecentAlumniTable />
      </div>

      <style jsx>{`
        .admin-overview {
          max-width: 1200px;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 32px;
        }
        .stat-card {
          background: var(--w);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
          text-decoration: none;
          color: inherit;
          transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
        }
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
          border-color: var(--primary);
        }
        .stat-icon {
          font-size: 28px;
          margin-bottom: 8px;
        }
        .stat-value {
          font-size: 32px;
          font-weight: 700;
          color: var(--ink);
          line-height: 1;
          margin-bottom: 4px;
        }
        .stat-label {
          font-size: 13px;
          color: var(--muted-ink);
          font-weight: 500;
        }
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .section-header h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }
        .view-all {
          font-size: 13px;
          color: var(--primary);
          text-decoration: none;
          font-weight: 500;
        }
        .view-all:hover {
          text-decoration: underline;
        }
        .quick-actions {
          margin-bottom: 32px;
        }
        .action-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 16px;
        }
        .action-card {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          background: var(--w);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 20px;
          text-decoration: none;
          color: inherit;
          transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
        }
        .action-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
          border-color: var(--primary);
        }
        .action-icon {
          font-size: 28px;
          flex-shrink: 0;
        }
        .action-content h3 {
          margin: 0 0 4px;
          font-size: 15px;
          font-weight: 600;
          color: var(--ink);
        }
        .action-content p {
          margin: 0;
          font-size: 13px;
          color: var(--muted-ink);
        }
        .recent-section {
          background: var(--w);
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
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
        .stat-card.loading .stat-value {
          height: 32px;
          width: 60px;
        }
        .stat-card.loading .stat-label {
          height: 13px;
          width: 80px;
        }
        .section-header.skeleton {
          height: 18px;
          width: 150px;
          margin-bottom: 16px;
        }
        .action-card.skeleton {
          height: 80px;
        }
      `}</style>
    </div>
  );
}

function RecentAlumniTable() {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAlumni() {
      try {
        const res = await fetch("/api/admin/alumni?limit=5&sort=-createdAt", { credentials: "include" });
        const data = await res.json();
        if (res.ok) {
          setAlumni(data.items || []);
        } else {
          setError(data.error || "Failed to load alumni");
        }
      } catch (err) {
        setError("Failed to load recent alumni");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchAlumni();
  }, []);

  const getStatusBadge = (status) => {
    const labels = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
    return (
      <span className={`status-badge status-${status}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Batch</th>
              <th>Branch</th>
              <th>Status</th>
              <th>Membership</th>
              <th>Registered</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3].map((i) => (
              <tr key={i}>
                <td><div className="skeleton" style={{ width: "120px", height: "16px" }} /></td>
                <td><div className="skeleton" style={{ width: "180px", height: "16px" }} /></td>
                <td><div className="skeleton" style={{ width: "60px", height: "16px" }} /></td>
                <td><div className="skeleton" style={{ width: "100px", height: "16px" }} /></td>
                <td><div className="skeleton" style={{ width: "80px", height: "24px" }} /></td>
                <td><div className="skeleton" style={{ width: "100px", height: "16px" }} /></td>
                <td><div className="skeleton" style={{ width: "100px", height: "16px" }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (error) {
    return <div className="error-state">Failed to load recent alumni</div>;
  }

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Batch</th>
            <th>Branch</th>
            <th>Status</th>
            <th>Membership</th>
            <th>Registered</th>
          </tr>
        </thead>
        <tbody>
          {alumni.length === 0 ? (
            <tr>
              <td colSpan={7} className="empty-state">No alumni registered yet</td>
            </tr>
          ) : (
            alumni.map((user) => (
              <tr key={user._id}>
                <td>
                  <Link href={`/admin/alumni/${user._id}`} className="user-link">
                    {user.name}
                  </Link>
                </td>
                <td>{user.email}</td>
                <td>{user.batch || "—"}</td>
                <td>{user.branch || "—"}</td>
                <td>{getStatusBadge(user.status)}</td>
                <td>
                  <span className={`membership-badge membership-${user.membershipType}`}>
                    {user.membershipType === "life" ? "Life" : "General"}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }) {
  const labels = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
  return (
    <span className={`status-badge status-${status}`}>
      {labels[status] || status}
    </span>
  );
}