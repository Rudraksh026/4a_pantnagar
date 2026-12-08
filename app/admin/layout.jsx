"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./admin.css";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: "📊", disabled: false },
  { href: "/admin/alumni", label: "Alumni", icon: "👥", disabled: false },
  { href: "/admin/pages", label: "Pages", icon: "📄", disabled: true, soon: true },
  { href: "/admin/navigation", label: "Navigation", icon: "🧭", disabled: true, soon: true },
  { href: "/admin/banners", label: "Banners", icon: "🖼️", disabled: true, soon: true },
  { href: "/admin/news", label: "News", icon: "📰", disabled: true, soon: true },
  { href: "/admin/events", label: "Events", icon: "📅", disabled: true, soon: true },
  { href: "/admin/gallery", label: "Gallery", icon: "🖼️", disabled: true, soon: true },
  { href: "/admin/videos", label: "Videos", icon: "🎬", disabled: true, soon: true },
  { href: "/admin/settings", label: "Settings", icon: "⚙️", disabled: true, soon: true },
];

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      window.location.href = "/";
    } catch {
      window.location.href = "/";
    }
  };

  return (
    <div className="admin-layout">
      <aside
        className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}
        role="navigation"
        aria-label="Admin navigation"
      >
        <div className="sidebar-header">
          <h2>4A Admin</h2>
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>
        <nav className="sidebar-nav">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                {item.disabled ? (
                  <span className={`nav-link disabled ${pathname.startsWith(item.href) ? "active" : ""}`}>
                    <span className="nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                    {item.soon && <span className="soon-badge">Soon</span>}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className={`nav-link ${pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href)) ? "active" : ""}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="sidebar-footer">
          <Link href="/" target="_blank" rel="noopener noreferrer" className="nav-link">
            <span className="nav-icon">🌐</span>
            <span>View Site</span>
          </Link>
        </div>
      </aside>

      <button
        className="sidebar-toggle-btn"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open sidebar"
        aria-expanded={sidebarOpen}
      >
        ☰
      </button>

      <main className="admin-main" role="main">
        <header className="admin-header">
          <h1>Admin Dashboard</h1>
          <button className="btn btn-secondary logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </header>
        <div className="admin-content">{children}</div>
      </main>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      <style jsx>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background: var(--bg);
        }
        .admin-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          width: 260px;
          height: 100vh;
          background: var(--w);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          z-index: 100;
          transform: translateX(-100%);
          transition: transform 0.25s ease;
        }
        .admin-sidebar.open {
          transform: translateX(0);
        }
        .sidebar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid var(--border);
        }
        .sidebar-header h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: var(--ink);
        }
        .sidebar-toggle {
          display: none;
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: var(--ink);
        }
        .sidebar-nav {
          flex: 1;
          padding: 16px;
          overflow-y: auto;
        }
        .sidebar-nav ul {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 8px;
          color: var(--ink);
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .nav-link:hover:not(.disabled) {
          background: var(--muted);
        }
        .nav-link.active {
          background: var(--primary);
          color: #fff;
        }
        .nav-link.active .nav-icon {
          filter: brightness(0) invert(1);
        }
        .nav-link.disabled {
          color: var(--muted-ink);
          cursor: not-allowed;
        }
        .nav-link.disabled .nav-icon {
          opacity: 0.5;
        }
        .soon-badge {
          margin-left: auto;
          font-size: 10px;
          font-weight: 600;
          padding: 2px 6px;
          background: var(--muted);
          color: var(--muted-ink);
          border-radius: 4px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .nav-icon {
          font-size: 18px;
          width: 24px;
          text-align: center;
        }
        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid var(--border);
        }
        .sidebar-toggle-btn {
          display: none;
          position: fixed;
          top: 16px;
          left: 16px;
          z-index: 101;
          width: 44px;
          height: 44px;
          border-radius: 8px;
          background: var(--w);
          border: 1px solid var(--border);
          font-size: 20px;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .admin-main {
          flex: 1;
          margin-left: 0;
          min-width: 0;
          transition: margin-left 0.25s ease;
        }
        .admin-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px;
          border-bottom: 1px solid var(--border);
          background: var(--w);
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .admin-header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
          color: var(--ink);
        }
        .logout-btn {
          padding: 8px 16px;
          font-size: 13px;
        }
        .admin-content {
          padding: 24px;
        }
        .sidebar-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          z-index: 99;
        }
        @media (max-width: 768px) {
          .sidebar-toggle {
            display: block;
          }
          .sidebar-toggle-btn {
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .sidebar-overlay {
            display: block;
          }
        }
        @media (min-width: 769px) {
          .admin-sidebar {
            position: sticky;
            top: 0;
            height: 100vh;
            transform: none;
          }
          .admin-main {
            margin-left: 260px;
          }
        }
      `}</style>
    </div>
  );
}