"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";

function buildNavTree(items) {
  const map = new Map(items.map((item) => [item._id.toString(), { ...item, children: [] }]));
  const roots = [];
  items.forEach((item) => {
    const node = map.get(item._id.toString());
    if (item.parentId && map.has(item.parentId.toString())) {
      map.get(item.parentId.toString()).children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

function NavItem({ item }) {
  const [subOpen, setSubOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;

  const getHref = () => {
    if (item.type === "page" && item.page) {
      return `/${item.page.slug}`;
    }
    if (item.type === "external") {
      return item.url;
    }
    if (item.type === "anchor") {
      return item.url;
    }
    return "#";
  };

  const getTarget = () => {
    if (item.type === "external" || item.openInNewTab) {
      return "_blank";
    }
    return undefined;
  };

  const getRel = () => {
    if (item.type === "external" || item.openInNewTab) {
      return "noopener noreferrer";
    }
    return undefined;
  };

  return (
    <li className={hasChildren ? "has-children" : ""}>
      <Link
        href={getHref()}
        target={getTarget()}
        rel={getRel()}
        onClick={() => !hasChildren && setMenuOpen(false)}
        className={hasChildren ? "nav-parent" : ""}
        onMouseEnter={() => hasChildren && setSubOpen(true)}
        onMouseLeave={() => hasChildren && setSubOpen(false)}
      >
        {item.label}
        {hasChildren && <span className="dropdown-arrow">▼</span>}
      </Link>
      {hasChildren && (
        <ul className="submenu" onMouseEnter={() => setSubOpen(true)} onMouseLeave={() => setSubOpen(false)}>
          {item.children.map((child) => (
            <NavItem key={child._id} item={child} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function SiteShell({ children, settings = {}, navItems = [], user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);
  const [loading, setLoading] = useState(!user);

  useEffect(() => {
    if (user) {
      setCurrentUser(user);
      setLoading(false);
      return;
    }
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const data = await res.json();
        setCurrentUser(data.user);
      } catch {
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, [user]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      setCurrentUser(null);
    } catch {
      // ignore
    }
  }

  const tree = buildNavTree(navItems.filter((item) => item.isVisible));

  if (loading) {
    return (
      <>
        <a className="skip" href="#main">Skip to content</a>
        <header>
          <div className="wrap">
            <nav aria-label="Main">
              <a className="logo" href="/" aria-label={settings.siteName || "4A Pantnagar"}>{settings.siteName || "4A Pantnagar"}</a>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <Footer settings={settings} />
      </>
    );
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header
        navItems={navItems}
        user={currentUser}
        onRegister={() => {}}
        onLogin={() => {}}
      />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <style jsx>{`
        .skip {
          position: absolute;
          top: -100%;
          left: 16px;
          padding: 8px 16px;
          background: var(--g);
          color: var(--w);
          border-radius: 4px;
          z-index: 1000;
          text-decoration: none;
        }
        .skip:focus { top: 16px; }
      `}</style>
    </>
  );
}