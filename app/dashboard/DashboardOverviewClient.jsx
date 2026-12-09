"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Photo from "../components/shared/Photo";
import { PageHeader, Card, Tile, PillButton } from "../components/dashboard/Card";
import { mediaUrl, getInitials } from "../../lib/media";
import { Users, Newspaper, Calendar, GalleryVertical, Video, ExternalLink, User, Lock, Award, CreditCard } from "lucide-react";
import "../components/dashboard/shell.css";

export default function DashboardOverviewClient({ latestNews, upcomingEvents }) {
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

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatFullDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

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
                {user?.status === "approved" && user?.membershipType === "general" && (
                  <Link href="/dashboard/life-membership" className="shell-tile">
                    <div className="shell-tile-icon orange">
                      <Award width="24" height="24" strokeWidth={2} />
                    </div>
                    <span className="shell-tile-label">Apply for Life Membership</span>
                  </Link>
                )}
              </div>
            </div>
          </Card>

          {/* Alumni Sections */}
          <Card>
            <div className="shell-card-header">
              <h2 className="shell-card-title">Alumni Sections</h2>
            </div>
            <div className="shell-card-body">
              <div className="shell-tilegrid">
                <Link href="/dashboard/news" className="shell-tile">
                  <div className="shell-tile-icon purple">
                    <Newspaper width="24" height="24" strokeWidth={2} />
                  </div>
                  <span className="shell-tile-label">Newsroom</span>
                </Link>
                <Link href="/dashboard/events" className="shell-tile">
                  <div className="shell-tile-icon green">
                    <Calendar width="24" height="24" strokeWidth={2} />
                  </div>
                  <span className="shell-tile-label">Events</span>
                </Link>
                <Link href="/dashboard/gallery" className="shell-tile">
                  <div className="shell-tile-icon orange">
                    <GalleryVertical width="24" height="24" strokeWidth={2} />
                  </div>
                  <span className="shell-tile-label">Gallery</span>
                </Link>
                <Link href="/dashboard/videos" className="shell-tile">
                  <div className="shell-tile-icon red">
                    <Video width="24" height="24" strokeWidth={2} />
                  </div>
                  <span className="shell-tile-label">Videos</span>
                </Link>
                <Link href="/dashboard/members" className="shell-tile">
                  <div className="shell-tile-icon blue">
                    <Users width="24" height="24" strokeWidth={2} />
                  </div>
                  <span className="shell-tile-label">Members Directory</span>
                </Link>
              </div>
            </div>
          </Card>

          {/* Latest News & Upcoming Events */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
            <Card>
              <div className="shell-card-header">
                <h2 className="shell-card-title">Latest News</h2>
              </div>
              {latestNews && latestNews.length > 0 ? (
                <div className="dashboard-news-list">
                  {latestNews.map((item) => (
                    <Link key={item._id} href={`/news/${item.slug}`} className="dashboard-news-item">
                      <div className="dashboard-news-image">
                        {item.coverUrl && <Photo src={item.coverUrl} alt={item.title} />}
                      </div>
                      <div className="dashboard-news-content">
                        <time className="dashboard-news-date">{formatDate(item.publishedAt || item.createdAt)}</time>
                        <h3 className="dashboard-news-title">{item.title}</h3>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="shell-empty" style={{ padding: "40px 20px" }}>
                  <svg className="shell-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2z" />
                    <polyline points="2 22 2 22" />
                    <path d="M2 12h20" />
                    <path d="M8 6h2" />
                    <path d="M8 10h2" />
                    <path d="M8 14h2" />
                    <path d="M8 18h2" />
                  </svg>
                  <h3 className="shell-empty-title">No News Yet</h3>
                  <p className="shell-empty-text">Published news articles will appear here once available.</p>
                </div>
              )}
              <div className="card-footer">
                <PillButton variant="blue" href="/news" size="sm">Browse All News</PillButton>
              </div>
            </Card>

            <Card>
              <div className="shell-card-header">
                <h2 className="shell-card-title">Upcoming Events</h2>
              </div>
              {upcomingEvents && upcomingEvents.length > 0 ? (
                <div className="dashboard-events-list">
                  {upcomingEvents.map((event) => (
                    <Link key={event._id} href={`/events/${event.slug}`} className="dashboard-event-item">
                      <div className="dashboard-event-image">
                        {event.coverUrl && <Photo src={event.coverUrl} alt={event.title} />}
                      </div>
                      <div className="dashboard-event-content">
                        <time className="dashboard-event-date">
                          {event.startDate && formatFullDate(event.startDate)}
                          {event.endDate && event.endDate !== event.startDate && ` – ${formatFullDate(event.endDate)}`}
                        </time>
                        {event.venue && <span className="dashboard-event-venue">{event.venue}</span>}
                        <h3 className="dashboard-event-title">{event.title}</h3>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="shell-empty" style={{ padding: "40px 20px" }}>
                  <svg className="shell-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <h3 className="shell-empty-title">No Upcoming Events</h3>
                  <p className="shell-empty-text">Published events will appear here once available.</p>
                </div>
              )}
              <div className="card-footer">
                <PillButton variant="blue" href="/events" size="sm">Browse All Events</PillButton>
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
        .dashboard-news-list,
        .dashboard-events-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .dashboard-news-item,
        .dashboard-event-item {
          display: flex;
          gap: 12px;
          padding: 12px;
          text-decoration: none;
          color: inherit;
          background: var(--shell-card);
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          transition: box-shadow 0.2s;
        }
        .dashboard-news-item:hover,
        .dashboard-event-item:hover {
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        }
        .dashboard-news-image,
        .dashboard-event-image {
          width: 80px;
          height: 60px;
          border-radius: 6px;
          overflow: hidden;
          background: var(--shell-muted);
          flex-shrink: 0;
        }
        .dashboard-news-image img,
        .dashboard-event-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .dashboard-news-content,
        .dashboard-event-content {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .dashboard-news-date,
        .dashboard-event-date {
          font-size: 12px;
          color: var(--shell-muted);
          margin-bottom: 4px;
        }
        .dashboard-news-title,
        .dashboard-event-title {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: var(--shell-ink);
          line-height: 1.3;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .dashboard-event-venue {
          font-size: 12px;
          color: var(--shell-muted);
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .dashboard-event-venue::before {
          content: "";
          width: 12px;
          height: 12px;
          background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z'/%3E%3Ccircle cx='12' cy='10' r='3'/%3E%3C/svg%3E") no-repeat center;
          background-size: contain;
        }
        .card-footer {
          padding: 16px;
          border-top: 1px solid var(--shell-border);
          margin-top: 8px;
        }
        .shell-tilegrid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 12px;
        }
        .shell-tile {
          text-decoration: none;
        }
      `}</style>
    </div>
  );
}