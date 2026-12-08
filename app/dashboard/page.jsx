"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { mediaUrl, getInitials } from "@/lib/media";

export default function DashboardOverview() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/alumni/profile", { credentials: "include" });
        const data = await res.json();
        if (res.ok) {
          setUser(data.user);
        } else {
          if (res.status === 401 || res.status === 403) {
            window.location.href = "/?login=1";
          } else {
            setError(data.error || "Failed to load profile");
          }
        }
      } catch {
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  const calculateCompleteness = (user) => {
    if (!user) return { percent: 0, missing: [] };

    const fields = [
      { key: 'name', label: 'Name', value: user.name },
      { key: 'email', label: 'Email', value: user.email },
      { key: 'phone', label: 'Phone', value: user.phone },
      { key: 'batch', label: 'Batch', value: user.batch },
      { key: 'branch', label: 'Branch', value: user.branch },
      { key: 'company', label: 'Company', value: user.profile?.company },
      { key: 'designation', label: 'Designation', value: user.profile?.designation },
      { key: 'city', label: 'City', value: user.profile?.city },
      { key: 'country', label: 'Country', value: user.profile?.country },
      { key: 'linkedin', label: 'LinkedIn', value: user.profile?.linkedin },
      { key: 'bio', label: 'Bio', value: user.profile?.bio },
      { key: 'photo', label: 'Photo', value: user.profile?.photoKey },
    ];

    const filled = fields.filter(f => f.value && String(f.value).trim() !== '').length;
    const percent = Math.round((filled / fields.length) * 100);
    const missing = fields.filter(f => !f.value || String(f.value).trim() === '').map(f => f.label);

    return { percent, missing };
  };

  const getStatusBanner = (user) => {
    if (!user) return null;

    if (user.status === "pending") {
      return (
        <div className="status-banner pending">
          <span className="icon">⏳</span>
          <div className="content">
            <div className="title">Account Pending Approval</div>
            <div className="message">
              Your account is awaiting admin approval. You can complete your profile in the meantime.
            </div>
          </div>
        </div>
      );
    }

    if (user.status === "rejected") {
      return (
        <div className="status-banner rejected">
          <span className="icon">❌</span>
          <div className="content">
            <div className="title">Registration Not Approved</div>
            <div className="message">
              {user.rejectionReason
                ? `Reason: ${user.rejectionReason}`
                : "Your registration was not approved. Please contact the alumni association for details."}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="status-banner approved">
        <span className="icon">✅</span>
        <div className="content">
          <div className="title">Welcome to Your Dashboard, {user.name}!</div>
          <div className="message">
            Your account is approved. You can now access all alumni features.
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="page-header">
          <h1>Dashboard</h1>
        </div>
        <div className="dashboard-grid">
          <div className="card">
            <div className="card-body">
              <div className="skeleton" style={{ width: "100px", height: "100px", borderRadius: "50%", margin: "0 auto 16px" }} />
              <div className="skeleton" style={{ width: "200px", height: "28px", margin: "0 auto 8px" }} />
              <div className="skeleton" style={{ width: "150px", height: "16px", margin: "0 auto 24px" }} />
              <div className="skeleton" style={{ width: "100%", height: "120px" }} />
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <div className="skeleton" style={{ width: "100%", height: "200px" }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="page-header">
          <h1>Dashboard</h1>
        </div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  const completeness = calculateCompleteness(user);
  const photoUrl = user?.profile?.photoKey ? mediaUrl(user.profile.photoKey) : null;
  const initials = getInitials(user?.name);

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p className="subtitle">Welcome back, {user?.name}</p>
      </div>

      {getStatusBanner(user)}

      <div className="dashboard-grid">
        {/* Profile Card Sidebar */}
        <div className="profile-card card">
          <div className="card-body" style={{ padding: 0 }}>
            <div className="profile-card">
              <div className="photo-upload">
                <div className="avatar">
                  {photoUrl ? (
                    <img src={photoUrl} alt={user.name} />
                  ) : (
                    initials
                  )}
                </div>
              </div>
              <h2 className="profile-name">{user.name}</h2>
              <p className="profile-email">{user.email}</p>

              <div className="profile-meta">
                {user.batch && <span>📅 Batch {user.batch}</span>}
                {user.branch && <span>📚 {user.branch}</span>}
                {user.profile?.company && <span>💼 {user.profile.company}</span>}
                {user.profile?.designation && <span>🎯 {user.profile.designation}</span>}
              </div>

              {/* Membership Badge */}
              {user.membershipType === "life" ? (
                <div className="membership-badge membership-life">
                  <span className="badge-icon">🎖️</span>
                  <span>Life Member</span>
                </div>
              ) : (
                <div className="membership-badge membership-general">
                  <span>General Member</span>
                </div>
              )}

              {user.membershipType === "life" && (
                <div className="life-member-details">
                  <div className="life-member-detail">
                    <span className="label">Life Member ID</span>
                    <span className="value">{user.lifeMemberId}</span>
                  </div>
                  <div className="life-member-detail">
                    <span className="label">Member Since</span>
                    <span className="value">{user.lifeMemberSince ? new Date(user.lifeMemberSince).getFullYear() : "N/A"}</span>
                  </div>
                </div>
              )}

              {/* Completeness Indicator */}
              <div className="completeness">
                <div className="completeness-header">
                  <span className="completeness-label">Profile Completeness</span>
                  <span className="completeness-percent">{completeness.percent}%</span>
                </div>
                <div className="completeness-bar">
                  <div className="completeness-fill" style={{ width: `${completeness.percent}%` }} />
                </div>
                {completeness.missing.length > 0 && (
                  <div className="missing-fields">
                    {completeness.missing.map((field, i) => (
                      <span key={i} className="missing-tag">Missing: {field}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="card">
          <div className="card-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="card-body">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
              <Link href="/dashboard/profile" className="action-card">
                <div className="action-icon">👤</div>
                <div className="action-content">
                  <h3>Edit Profile</h3>
                  <p>Update your personal and professional information</p>
                </div>
              </Link>
              <Link href="/dashboard/changepassword" className="action-card">
                <div className="action-icon">🔒</div>
                <div className="action-content">
                  <h3>Change Password</h3>
                  <p>Update your account password</p>
                </div>
              </Link>
              <Link href="/" target="_blank" rel="noopener noreferrer" className="action-card">
                <div className="action-icon">🌐</div>
                <div className="action-content">
                  <h3>View Public Site</h3>
                  <p>Browse the alumni website</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .dashboard-page {
          max-width: var(--max);
          margin: 0 auto;
          padding: 24px;
        }
        .page-header {
          margin-bottom: 24px;
        }
        .page-header h1 {
          margin: 0 0 8px;
          font-size: clamp(28px, 4vw, 36px);
          font-weight: 600;
          color: var(--ink);
        }
        .subtitle {
          color: var(--muted-ink);
          font-size: 15px;
        }
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
        }
        @media (min-width: 900px) {
          .dashboard-grid {
            grid-template-columns: 360px 1fr;
          }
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