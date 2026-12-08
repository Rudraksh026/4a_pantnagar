"use client";

import { useState } from "react";
import { Search, ChevronRight } from "lucide-react";
import { PillButton } from "./Card";
import "./shell.css";

const ACTIONS = [
  { label: "Manage Members", href: "/admin/alumni", variant: "red", icon: <Users width="16" height="16" strokeWidth={2.5} /> },
  { label: "Pending Approvals", href: "/admin/alumni?status=pending", variant: "blue", icon: <Clock width="16" height="16" strokeWidth={2.5} /> },
  { label: "Edit Banners", href: "/admin/banners", variant: "green", icon: <Image width="16" height="16" strokeWidth={2.5} /> },
  { label: "Edit Navigation", href: "/admin/navigation", variant: "purple", icon: <Navigation width="16" height="16" strokeWidth={2.5} /> },
  { label: "Add Page", href: "/admin/pages/new", variant: "blue", icon: <Plus width="16" height="16" strokeWidth={2.5} /> },
  { label: "Post News", href: "/admin/news/new", variant: "gray", disabled: true, soon: true, icon: <Newspaper width="16" height="16" strokeWidth={2.5} /> },
  { label: "Create Event", href: "/admin/events/new", variant: "gray", disabled: true, soon: true, icon: <CalendarPlus width="16" height="16" strokeWidth={2.5} /> },
  { label: "Add Video", href: "/admin/videos/new", variant: "gray", disabled: true, soon: true, icon: <Video width="16" height="16" strokeWidth={2.5} /> },
];

import { Users, Clock, Image, Navigation, Plus, Newspaper, CalendarPlus, Video } from "lucide-react";

export default function QuickActions() {
  const [query, setQuery] = useState("");

  const filtered = ACTIONS.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <div className="shell-quickactions-search">
        <Search className="shell-quickactions-search-icon" aria-hidden="true" />
        <input
          type="search"
          placeholder="Type to search for actions..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search actions"
        />
      </div>
      <div className="shell-quickactions-grid">
        {filtered.map((action) => (
          <PillButton
            key={action.label}
            variant={action.variant}
            href={action.href}
            disabled={action.disabled}
            icon={action.icon}
          >
            {action.label}
            {action.soon && <span className="shell-tile-soon" style={{ marginLeft: "auto" }}>Soon</span>}
          </PillButton>
        ))}
        {filtered.length === 0 && (
          <p style={{ color: "var(--shell-muted)", fontSize: "13px", width: "100%", textAlign: "center" }}>
            No actions match "{query}"
          </p>
        )}
      </div>
    </div>
  );
}