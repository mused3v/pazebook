"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEMO_PAGES, ownerBadges } from "@/lib/platform";

/** Thin line icons only — no filled or coloured icon art. */
function LineIcon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const BELL = "M6 9.5a6 6 0 1 1 12 0c0 4 1.2 5.6 2.2 6.8H3.8C4.8 15.1 6 13.5 6 9.5 M10 20a2.2 2.2 0 0 0 4 0";
const INBOX = "M4 5.5h16v11H4z M4 7l8 6 8-6";
const MENU = "M4.5 7h15 M4.5 12h15 M4.5 17h15";
const SEARCH = "M10.8 4a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6z M15.5 15.5 21 21";

const NAV_LINKS = [
  { href: "/search", label: "Shop" },
  { href: "/escrow", label: "Escrow" },
  { href: "/premium", label: "Premium" },
  { href: "/for-pages", label: "For Page Owners" },
  { href: "/owner/login", label: "Owner Login" },
];

/**
 * App bar (benchmark shell): small logo mark, a large rounded search pill
 * that submits to /search, and rounded-square icon buttons with badges.
 * Badge counts come from ownerBadges() — the same dashboard data the owner
 * pages render, so the numbers always agree.
 */
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const path = usePathname() || "/";
  const badges = ownerBadges(DEMO_PAGES[0]);

  return (
    <header className="site-header">
      <div className="header-inner appbar-inner">
        <Link href="/" className="logo" aria-label="Pazebook home">
          <span className="logo-mark">P</span>
          <span className="logo-word">pazebook</span>
        </Link>

        <form className="app-search" action="/search" role="search">
          <LineIcon d={SEARCH} size={17} />
          <input name="q" type="search" placeholder="Search products, Pages…" aria-label="Search products and Pages" />
        </form>

        <nav className="header-nav" aria-label="Main">
          {NAV_LINKS.slice(0, 4).map((l) => (
            <Link key={l.href} href={l.href}>{l.label}</Link>
          ))}
        </nav>

        <div className="appbar-actions">
          <Link href="/owner" className="app-icon-btn" aria-label={`Notifications, ${badges.alerts} need attention`}>
            <LineIcon d={BELL} />
            {badges.alerts > 0 && <span className="app-badge">{badges.alerts}</span>}
          </Link>
          <Link href="/owner/agent" className="app-icon-btn" aria-label={`Inbox, ${badges.inbox} unanswered questions`}>
            <LineIcon d={INBOX} />
            {badges.inbox > 0 && <span className="app-badge">{badges.inbox}</span>}
          </Link>
          <button type="button" className="app-icon-btn" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            <LineIcon d={MENU} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="app-menu" aria-label="Menu">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={path === l.href ? "app-menu-item active" : "app-menu-item"}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
