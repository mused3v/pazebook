"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Thin line icons only — no filled or coloured icon art. */
function Icon({ d }: { d: string }) {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ITEMS = [
  { href: "/", label: "Home", d: "M3 11.5 12 4l9 7.5 M5.5 10.5V20h13v-9.5" },
  { href: "/search", label: "Search", d: "M10.8 4a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6z M15.5 15.5 21 21" },
  { href: "/escrow", label: "Escrow", d: "M12 3.5 5 6v5.2c0 4.6 3 7.6 7 9.3 4-1.7 7-4.7 7-9.3V6l-7-2.5z M9 11.6l2.2 2.2L15.4 9.6" },
  { href: "/premium", label: "Premium", d: "M5 19h14 M5.5 16.5 4 7l5 3.6L12 5l3 5.6L20 7l-1.5 9.5h-13z" },
  { href: "/for-pages", label: "Owners", d: "M12 11.5a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6z M5 20c.8-3.2 3.6-5 7-5s6.2 1.8 7 5" },
];

/**
 * Floating bottom navigation for the customer journey (phones only, via CSS).
 * Hidden on /owner* — the owner dashboard ships its own section nav.
 */
export default function MobileNav() {
  const path = usePathname() || "/";
  if (path.startsWith("/owner")) return null;
  const active = (href: string) =>
    href === "/" ? path === "/" : path === href || path.startsWith(href + "/") || (href === "/search" && (path.startsWith("/product/") || path.startsWith("/page/")));
  return (
    <nav className="mobile-nav" aria-label="Quick navigation">
      {ITEMS.map((it) => (
        <Link key={it.href} href={it.href} className={active(it.href) ? "mobile-nav-item active" : "mobile-nav-item"} aria-current={active(it.href) ? "page" : undefined}>
          <Icon d={it.d} />
          <span>{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}
