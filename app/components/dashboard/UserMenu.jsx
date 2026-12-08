"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, User, Settings, Lock, Mail, Shield } from "lucide-react";
import "./shell.css";

export default function UserMenu({ user, isAdmin }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
      window.location.href = "/";
    } catch {
      window.location.href = "/";
    }
  };

  const initials = user?.name
    ? user.name.trim().split(/\s+/).map(p => p[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className={`shell-usermenu ${open ? "open" : ""}`} ref={menuRef}>
      <button
        className="shell-usermenu-trigger"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="User menu"
      >
        <span className="shell-usermenu-avatar" aria-hidden="true">
          {user?.photoUrl ? <img src={user.photoUrl} alt="" /> : initials}
        </span>
        <span style={{ maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {user?.name || "User"}
        </span>
        <ChevronDown className="shell-usermenu-chevron" aria-hidden="true" />
      </button>

      <div className="shell-usermenu-dropdown" role="menu">
        <div className="shell-usermenu-header">
          <div className="shell-usermenu-name">{user?.name || "User"}</div>
          <div className="shell-usermenu-role">{isAdmin ? "Admin" : "Alumni"}</div>
        </div>

        {!isAdmin && (
          <>
            <Link href="/dashboard/profile" className="shell-usermenu-item" role="menuitem">
              <User className="shell-usermenu-icon" aria-hidden="true" />
              My Profile
            </Link>
            <Link href="/dashboard/changepassword" className="shell-usermenu-item" role="menuitem">
              <Lock className="shell-usermenu-icon" aria-hidden="true" />
              Change Password
            </Link>
            <div className="shell-usermenu-divider" />
          </>
        )}

        {isAdmin && (
          <>
            <Link href="/admin/settings" className="shell-usermenu-item" role="menuitem">
              <Settings className="shell-usermenu-icon" aria-hidden="true" />
              Settings
            </Link>
            <div className="shell-usermenu-divider" />
          </>
        )}

        <button
          className="shell-usermenu-item logout"
          onClick={handleLogout}
          role="menuitem"
        >
          <LogOut className="shell-usermenu-icon" aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  );
}