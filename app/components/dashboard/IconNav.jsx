"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import "./shell.css";

export default function IconNav({ items }) {
  const pathname = usePathname();

  return (
    <nav className="shell-iconnav" aria-label="Dashboard navigation">
      <div className="shell-iconnav-inner">
        <ul className="shell-iconnav-list" role="tablist">
          {items.map((item) => {
            const isActive = item.href === "/admin" || item.href === "/dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const href = item.disabled ? undefined : item.href;

            return (
              <li key={item.href} role="presentation">
                {item.disabled ? (
                  <span
                    className={`shell-iconnav-item disabled ${isActive ? "active" : ""}`}
                    aria-disabled="true"
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="shell-iconnav-icon" aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                    <span className="shell-iconnav-soon">Soon</span>
                  </span>
                ) : (
                  <Link
                    href={href}
                    className={`shell-iconnav-item ${isActive ? "active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    role="tab"
                  >
                    <span className="shell-iconnav-icon" aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                    {item.badge && <span className="shell-iconnav-badge">{item.badge}</span>}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}