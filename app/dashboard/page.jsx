"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader, Card, StatCard, Tile, PillButton } from "../components/dashboard/Card";
import { mediaUrl, getInitials } from "@/lib/media";
import { Plus, Users, Newspaper, Calendar, GalleryVertical, Video, ExternalLink, User, Lock } from "lucide-react";
import "../components/dashboard/shell.css";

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
        <div className="shell-statusbanner pending">
          <svg className="shell-statusbanner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
            <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="shell-statusbanner-content">
            <div className="shell-statusbanner-title">Account Pending Approval</div>
            <div className="shell-statusbanner-message">
              Your account is awaiting admin approval. You can complete your profile in the meantime.
            </div>
          </div>
        </div>
      );
    }

    if (user.status === "rejected") {
      return (
        <div className="shell-statusbanner rejected">
          <svg className="shell-statusbanner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
            <line x1="15" y1="9" x2="9" y2="15" strokeWidth="2" strokeLinecap="round" />
            <line x1="9" y1="9" x2="15" y2="15" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="shell-statusbanner-content">
            <div className="shell-statusbanner-title">Registration Not Approved</div>
            <div className="shell-statusbanner-message">
              {user.rejectionReason
                ? `Reason: ${user.rejectionReason}`
                : "Your registration was not approved. Please contact the alumni association for details."}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="shell-statusbanner approved">
        <svg className="shell-statusbanner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="1.5" />
          <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="shell-statusbanner-content">
          <div className="shell-statusbanner-title">Welcome to Your Dashboard, {user.name}!</div>
          <div className="shell-statusbanner-message">
            Your account is approved. You can now access all alumni features.
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="shell-container">
        <PageHeader title="Dashboard" subtitle="Welcome back" />
        <Card>
          <div className="skeleton" style={{ height: "400px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shell-container">
        <PageHeader title="Dashboard" subtitle="Welcome back" />
        <div className="shell-statusbanner rejected">{error}</div>
      </div>
    );
  }

  const completeness = calculateCompleteness(user);
  const photoUrl = user?.profile?.photoKey ? mediaUrl(user.profile.photoKey) : null;
  const initials = getInitials(user?.name);

  return (
    <div className="shell-container">
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${user?.name}`} />

      {getStatusBanner(user)}

      <div className="dashboard-grid">
        {/* Profile Card Sidebar */}
        <div className="profile-card shell-card">
          <div className="shell-profilecard">
            <div className="shell-profilecard-avatar">
              {photoUrl ? (
                <img src={photoUrl} alt={user.name} />
              ) : (
                initials
              )}
            </div>
            <h2 className="shell-profilecard-name">{user.name}</h2>
            <p style={{ color: "var(--shell-muted)", margin: "0 0 16px" }}>{user.email}</p>

            <div className="shell-profilecard-meta">
              {user.batch && (
                <span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  Batch {user.batch}
                </span>
              )}
              {user.branch && (
                <span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5a2 2 0 0 0 2 2h8" />
                  </svg>
                  {user.branch}
                </span>
              )}
              {user.profile?.company && (
                <span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                    <path d="M8 21h8" />
                    <path d="M12 17v4" />
                  </svg>
                  {user.profile.company}
                </span>
              )}
              {user.profile?.designation && (
                <span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                    <path d="M2 7l10 5 10-5" />
                    <path d="M22 12V2" />
                  </svg>
                  {user.profile.designation}
                </span>
              )}
            </div>

            {/* Membership Badge */}
            {user.membershipType === "life" ? (
              <div className="shell-membershipbadge life">
                <span className="shell-membershipbadge-icon">🎖️</span>
                <span>Life Member</span>
              </div>
            ) : (
              <div className="shell-membershipbadge general">
                <span>General Member</span>
              </div>
            )}

            {user.membershipType === "life" && (
              <div className="shell-membershipbadge-details">
                <div className="shell-membershipbadge-detail">
                  <span className="label">Life Member ID</span>
                  <span className="value">{user.lifeMemberId}</span>
                </div>
                <div className="shell-membershipbadge-detail">
                  <span className="label">Member Since</span>
                  <span className="value">{user.lifeMemberSince ? new Date(user.lifeMemberSince).getFullYear() : "N/A"}</span>
                </div>
              </div>
            )}

            {/* Completeness Indicator */}
            <div className="shell-completeness">
              <div className="shell-completeness-header">
                <span className="shell-completeness-label">Profile Completeness</span>
                <span className="shell-completeness-percent">{completeness.percent}%</span>
              </div>
              <div className="shell-completeness-bar">
                <div className="shell-completeness-fill" style={{ width: `${completeness.percent}%` }} />
              </div>
              {completeness.missing.length > 0 && (
                <div className="shell-missingfields">
                  {completeness.missing.map((field, i) => (
                    <span key={i} className="shell-missingfield">Missing: {field}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div>
          <Card>
            <div className="shell-card-header">
              <h2 className="shell-card-title">Quick Actions</h2>
            </div>
            <div className="shell-card-body">
              <div className="shell-quickactions-grid">
                <Link href="/dashboard/profile" className="shell-tile">
                  <div className="shell-tile-icon blue">
                    <User width="24" height="24" strokeWidth={2} />
                  </div>
                  <span className="shell-tile-label">Edit Profile</span>
                </Link>
                <Link href="/dashboard/changepassword" className="shell-tile">
                  <div className="shell-tile-icon purple">
                    <Lock width="24" height="24" strokeWidth={2} />
                  </div>
                  <span className="shell-tile-label">Change Password</span>
                </Link>
                <Link href="/" target="_blank" rel="noopener noreferrer" className="shell-tile">
                  <div className="shell-tile-icon green">
                    <ExternalLink width="24" height="24" strokeWidth={2} />
                  </div>
                  <span className="shell-tile-label">View Public Site</span>
                </Link>
              </div>
            </div>
          </Card>

          {/* Upcoming Sections - Disabled for now */}
          <Card>
            <div className="shell-card-header">
              <h2 className="shell-card-title">Alumni Sections</h2>
            </div>
            <div className="shell-card-body">
              <div className="shell-tilegrid">
                <Tile
                  icon={<Users width="24" height="24" strokeWidth={2} />}
                  iconColor="blue"
                  label="Members Directory"
                  disabled={true}
                  soon={true}
                />
                <Tile
                  icon={<Newspaper width="24" height="24" strokeWidth={2} />}
                  iconColor="purple"
                  label="Newsroom"
                  disabled={true}
                  soon={true}
                />
                <Tile
                  icon={<Calendar width="24" height="24" strokeWidth={2} />}
                  iconColor="green"
                  label="Events"
                  disabled={true}
                  soon={true}
                />
                <Tile
                  icon={<GalleryVertical width="24" height="24" strokeWidth={2} />}
                  iconColor="orange"
                  label="Gallery"
                  disabled={true}
                  soon={true}
                />
                <Tile
                  icon={<Video width="24" height="24" strokeWidth={2} />}
                  iconColor="red"
                  label="Videos"
                  disabled={true}
                  soon={true}
                />
              </div>
            </div>
          </Card>

          {/* Empty States for News & Events */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
            <Card>
              <div className="shell-empty">
                <svg className="shell-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2z" />
                  <polyline points="2 22 2 22" />
                  <path d="M2 12h20" />
                  <path d="M8 6h2" />
                  <path d="M8 10h2" />
                  <path d="M8 14h2" />
                  <path d="M8 18h2" />
                </svg>
                <h3 className="shell-empty-title">Latest News</h3>
                <p className="shell-empty-text">Published news articles will appear here once available.</p>
                <PillButton variant="blue" href="/news" size="sm" style={{ marginTop: "16px" }}>
                  Browse News
                </PillButton>
              </div>
            </Card>

            <Card>
              <div className="shell-empty">
                <svg className="shell-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <h3 className="shell-empty-title">Upcoming Events</h3>
                <p className="shell-empty-text">Published events will appear here once available.</p>
                <PillButton variant="blue" href="/events" size="sm" style={{ marginTop: "16px" }}>
                  Browse Events
                </PillButton>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        .shell-container {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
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
        .profile-card {
          height: fit-content;
          position: sticky;
          top: 100px;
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