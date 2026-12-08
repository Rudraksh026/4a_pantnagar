"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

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

export default function Header({ navItems = [], onRegister, onLogin, user: userProp }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(userProp);
  const [loading, setLoading] = useState(!userProp);

  useEffect(() => {
    if (userProp) {
      setUser(userProp);
      setLoading(false);
      return;
    }
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const data = await res.json();
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, [userProp]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      setUser(null);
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
              <a className="logo" href="#home" aria-label="4A Pantnagar home">
                4A Pantnagar<small>Alumni Alma Mater Advancement Association</small>
              </a>
            </nav>
          </div>
        </header>
      </>
    );
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <div className="wrap">
          <nav aria-label="Main">
            <a className="logo" href="/" aria-label="4A Pantnagar home">
              4A Pantnagar<small>Alumni Alma Mater Advancement Association</small>
            </a>
            <button
              className="tog"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              Menu
            </button>
            <ul className={`menu${menuOpen ? " open" : ""}`} id="menu" onClick={() => setMenuOpen(false)}>
              {tree.map((item) => (
                <NavItem key={item._id} item={item} />
              ))}
              {user ? (
                <>
                  <li>
                    <Link
                      className="reg"
                      href={user.role === "admin" ? "/admin" : "/dashboard"}
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <button type="button" onClick={handleLogout}>
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li><button type="button" className="reg" onClick={onRegister}>Register</button></li>
                  <li><button type="button" onClick={onLogin}>Login</button></li>
                </>
              )}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}