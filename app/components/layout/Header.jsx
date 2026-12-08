"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function Header({ onRegister, onLogin }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      setUser(null);
    } catch {
      // ignore
    }
  }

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
            <a className="logo" href="#home" aria-label="4A Pantnagar home">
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
              <li><a href="#home">Home</a></li>
              <li><a href="#about">About 4A</a></li>
              <li><a href="#alumni">Alumni</a></li>
              <li><Link href="/events">Events</Link></li>
              <li><Link href="/news">Newsroom</Link></li>
              <li><a href="#gallery">Gallery</a></li>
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