import { getAdminStats } from "@/lib/stats.js";
import { Card, StatCard, PageHeader, Tile, PillButton } from "../components/dashboard/Card";
import QuickActions from "../components/dashboard/QuickActions";
import { Users, Clock, CheckCircle, XCircle, Award, FileText, Navigation, Image, Settings, Newspaper, Calendar, GalleryVertical, Video, BarChart2, Activity, Download, AlertTriangle, Shield } from "lucide-react";
import "../components/dashboard/shell.css";

const ADMIN_TILES = [
  { label: "Pages", href: "/admin/pages", icon: <FileText width="24" height="24" strokeWidth={2} />, iconColor: "blue", disabled: false },
  { label: "Navigation", href: "/admin/navigation", icon: <Navigation width="24" height="24" strokeWidth={2} />, iconColor: "purple", disabled: false },
  { label: "Banners", href: "/admin/banners", icon: <Image width="24" height="24" strokeWidth={2} />, iconColor: "green", disabled: false },
  { label: "Settings", href: "/admin/settings", icon: <Settings width="24" height="24" strokeWidth={2} />, iconColor: "orange", disabled: false },
  { label: "News", href: "/admin/news", icon: <Newspaper width="24" height="24" strokeWidth={2} />, iconColor: "gray", disabled: false },
  { label: "Events", href: "/admin/events", icon: <Calendar width="24" height="24" strokeWidth={2} />, iconColor: "gray", disabled: false },
  { label: "Gallery", href: "/admin/gallery", icon: <GalleryVertical width="24" height="24" strokeWidth={2} />, iconColor: "gray", disabled: false },
  { label: "Videos", href: "/admin/videos", icon: <Video width="24" height="24" strokeWidth={2} />, iconColor: "gray", disabled: false },
  { label: "Statistics", href: "/admin/statistics", icon: <BarChart2 width="24" height="24" strokeWidth={2} />, iconColor: "blue", disabled: false },
  { label: "Activities Log", href: "/admin/activity", icon: <Activity width="24" height="24" strokeWidth={2} />, iconColor: "purple", disabled: false },
  { label: "Members Export", href: "/admin/alumni/export", icon: <Download width="24" height="24" strokeWidth={2} />, iconColor: "green", disabled: false },
];

export default async function AdminDashboard() {
  const stats = await getAdminStats();
  const currentYear = new Date().getFullYear();
  const siteName = "Pantnagar Alumni Association";

  return (
    <>
      <PageHeader title="Admin Panel" subtitle="Manage your alumni association" />

      {/* Quick Actions Card */}
      <Card header={<h2 className="shell-card-title">Quick Actions</h2>}>
        <QuickActions />
      </Card>

      {/* Pending Actions Card */}
      <Card header={<h2 className="shell-card-title">Pending Actions</h2>}>
        {stats.pendingCount > 0 ? (
          <div className="shell-pending-row">
            <div className="shell-pending-icon" aria-hidden="true">
              <AlertTriangle width="20" height="20" strokeWidth={2} />
            </div>
            <div className="shell-pending-content">
              <div className="shell-pending-label">Alumni Awaiting Approval</div>
              <div className="shell-pending-count">{stats.pendingCount}</div>
            </div>
            <a href="/admin/alumni?status=pending" className="shell-pending-link">
              Review Now
              <Shield width="16" height="16" strokeWidth={2} />
            </a>
          </div>
        ) : (
          <div className="shell-pending-row empty">
            <div className="shell-pending-icon" style={{ background: "rgba(34, 197, 94, 0.12)", color: "var(--shell-success)" }} aria-hidden="true">
              <CheckCircle width="20" height="20" strokeWidth={2} />
            </div>
            <div className="shell-pending-content">
              <div className="shell-pending-label">All Caught Up</div>
              <div className="shell-pending-count" style={{ color: "var(--shell-success)" }}>0</div>
            </div>
            <span style={{ color: "var(--shell-muted)", fontSize: "13px" }}>No pending approvals</span>
          </div>
        )}

        {/* Life Member Requests */}
        {stats.lifeRequestsPending > 0 ? (
          <div className="shell-pending-row" style={{ borderLeftColor: "var(--shell-warning)" }}>
            <div className="shell-pending-icon" style={{ background: "rgba(245, 158, 11, 0.12)", color: "var(--shell-warning)" }}>
              <Award width="20" height="20" strokeWidth={2} />
            </div>
            <div className="shell-pending-content">
              <div className="shell-pending-label">Life Member Requests</div>
              <div className="shell-pending-count">{stats.lifeRequestsPending}</div>
            </div>
            <a href="/admin/alumni?lifeRequest=requested" className="shell-pending-link">Review</a>
          </div>
        ) : (
          <div className="shell-pending-row empty" style={{ borderLeftColor: "var(--shell-warning)" }}>
            <div className="shell-pending-icon" style={{ background: "rgba(245, 158, 11, 0.12)", color: "var(--shell-warning)" }}>
              <Award width="20" height="20" strokeWidth={2} />
            </div>
            <div className="shell-pending-content">
              <div className="shell-pending-label">Life Member Requests</div>
              <div className="shell-pending-count" style={{ color: "var(--shell-warning)" }}>0</div>
            </div>
            <span style={{ color: "var(--shell-muted)", fontSize: "13px" }}>No pending requests</span>
          </div>
        )}
      </Card>

      {/* Members Stats Card */}
      <Card header={<h2 className="shell-card-title">Members Overview</h2>}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
          <StatCard
            icon={<Users width="22" height="22" strokeWidth={2} />}
            iconColor="blue"
            value={stats.totalAlumni.toLocaleString()}
            label="Total Alumni"
            link={{ href: "/admin/alumni", label: "View all →" }}
          />
          <StatCard
            icon={<Clock width="22" height="22" strokeWidth={2} />}
            iconColor="orange"
            value={stats.pendingCount.toLocaleString()}
            label="Pending Approval"
            sublabel={`${stats.lastMonthCount} new this month`}
            link={{ href: "/admin/alumni?status=pending", label: "Review →" }}
          />
          <StatCard
            icon={<CheckCircle width="22" height="22" strokeWidth={2} />}
            iconColor="green"
            value={stats.approvedCount.toLocaleString()}
            label="Approved Members"
            sublabel={`${stats.approvalRate}% approval rate`}
            link={{ href: "/admin/alumni?status=approved", label: "View →" }}
          />
          <StatCard
            icon={<Award width="22" height="22" strokeWidth={2} />}
            iconColor="purple"
            value={stats.lifeMembers.toLocaleString()}
            label="Life Members"
            link={{ href: "/admin/alumni?membershipType=life", label: "View →" }}
          />
        </div>
      </Card>

      {/* Content Stats Card */}
      <Card header={<h2 className="shell-card-title">Content Overview</h2>}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
          <StatCard
            icon={<FileText width="22" height="22" strokeWidth={2} />}
            iconColor="blue"
            value={stats.newsThisYear.toLocaleString()}
            label="News Articles"
            sublabel={`Last: ${stats.lastNews}`}
            link={{ href: "/admin/news", label: "Manage →" }}
          />
          <StatCard
            icon={<Calendar width="22" height="22" strokeWidth={2} />}
            iconColor="green"
            value={stats.eventsThisYear.toLocaleString()}
            label="Events"
            sublabel={`Upcoming: ${stats.upcomingEvents}`}
            link={{ href: "/admin/events", label: "Manage →" }}
          />
          <StatCard
            icon={<Image width="22" height="22" strokeWidth={2} />}
            iconColor="purple"
            value={stats.albumsCount.toLocaleString()}
            label="Gallery Albums"
            link={{ href: "/admin/gallery", label: "Manage →" }}
          />
          <StatCard
            icon={<Video width="22" height="22" strokeWidth={2} />}
            iconColor="red"
            value={stats.videosCount.toLocaleString()}
            label="Videos"
            link={{ href: "/admin/videos", label: "Manage →" }}
          />
        </div>
      </Card>

      {/* Admin Sections Tile Grid */}
      <Card header={<h2 className="shell-card-title">Admin Sections</h2>}>
        <div className="shell-tilegrid">
          {ADMIN_TILES.map((tile) => (
            <Tile
              key={tile.label}
              icon={tile.icon}
              iconColor={tile.iconColor}
              label={tile.label}
              href={tile.href}
              disabled={tile.disabled}
              soon={tile.soon}
            />
          ))}
        </div>
      </Card>

      {/* Footer */}
      <footer className="shell-footer">
        <p>&copy; {currentYear} {siteName}. All rights reserved.</p>
      </footer>
    </>
  );
}