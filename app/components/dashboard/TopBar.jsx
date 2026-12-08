import Link from "next/link";
import { ChevronDown, MoreHorizontal } from "lucide-react";
import "./shell.css";

function filterVisibleTopLevel(navItems) {
  return navItems
    .filter((item) => item.isVisible && !item.parentId)
    .sort((a, b) => a.order - b.order);
}

function getLinkHref(item) {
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
}

export default function TopBar({ settings, navItems }) {
  const visibleItems = filterVisibleTopLevel(navItems);
  const primaryItems = visibleItems.slice(0, 5);
  const moreItems = visibleItems.slice(5);

  return (
    <header className="shell-topbar" role="banner">
      <div className="shell-topbar-left">
        <Link href="/" className="shell-logo" aria-label={settings?.siteName || "4A Pantnagar"}>
          {settings?.logoUrl ? (
            <img src={settings.logoUrl} alt="" className="shell-logo-img" />
          ) : (
            <svg className="shell-logo-img" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="6" fill="var(--g)" />
              <text x="50%" y="55%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" fontFamily="system-ui">4A</text>
            </svg>
          )}
          <span className="shell-logo-text">
            {settings?.siteName || "4A Pantnagar"}
            {settings?.tagline && <small>{settings.tagline}</small>}
          </span>
        </Link>

        <nav className="shell-topbar-nav" aria-label="Main navigation">
          {primaryItems.map((item) => (
            <Link
              key={item._id}
              href={getLinkHref(item)}
              className="shell-topbar-link"
              target={item.openInNewTab ? "_blank" : undefined}
              rel={item.openInNewTab ? "noopener noreferrer" : undefined}
            >
              {item.label}
            </Link>
          ))}
          {moreItems.length > 0 && (
            <div className="shell-topbar-more">
              <button className="shell-topbar-more-btn" aria-label="More navigation items" aria-expanded="false" aria-haspopup="true">
                <MoreHorizontal width="18" height="18" strokeWidth={2.5} />
              </button>
              <div className="shell-topbar-dropdown" role="menu">
                {moreItems.map((item) => (
                  <Link
                    key={item._id}
                    href={getLinkHref(item)}
                    className="shell-topbar-dropdown-item"
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    role="menuitem"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </nav>
      </div>

      <div className="shell-topbar-right" />
    </header>
  );
}