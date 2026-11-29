"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DEMO_PAGES, logout, ownerBadges } from "@/lib/platform";
import StartAgentLink from "@/components/StartAgentLink";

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
const CLOSE = "M6 6l12 12 M18 6L6 18";
const CHEVRON = "M9.5 5.5 16 12l-6.5 6.5";
const SHIELD = "M12 3.5 5 6v5.2c0 4.6 3 7.6 7 9.3 4-1.7 7-4.7 7-9.3V6l-7-2.5z M9 11.6l2.2 2.2L15.4 9.6";
const CROWN = "M5 19h14 M5.5 16.5 4 7l5 3.6L12 5l3 5.6L20 7l-1.5 9.5h-13z";
const STORE = "M4 7.5 5.6 3.5h12.8L20 7.5 M4 7.5h16 M4 7.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7.5 M9.5 20v-5.5h5V20";

/* Public navbar stays short: Services, Pricing, and the one Start
   action. Page Agent setup, Owner Login and Monitoring are NOT navbar
   items — setup starts from the Start button, and monitoring lives
   inside the owner dashboard and the admin dashboard only. */
const NAV_LINKS = [
  { href: "/for-pages", label: "Services" },
  { href: "/premium", label: "Pricing" },
];

const APP_MENU_LINKS = [
  { href: "/owner", label: "Dashboard" },
  { href: "/owner/agent", label: "Page Setup" },
  { href: "/for-pages", label: "Services" },
  { href: "/premium", label: "Pricing" },
];

const AGENT = "M12 3.5 13.9 9.1 19.5 11 13.9 12.9 12 18.5 10.1 12.9 4.5 11 10.1 9.1 12 3.5z";
const EYE = "M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z";
const SCAN = "M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8 M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8 M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16 M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16 M4 12h16";

/** Public-site menu sheet: the agent leads; scanner, escrow and search
    sit under a "Coming next" group label. Icon tile + bold label + chevron. */
type SheetItem =
  | { kind: "row"; href: string; label: string; d: string }
  | { kind: "label"; text: string };
const SHEET_ITEMS: SheetItem[] = [
  { kind: "row", href: "/for-pages", label: "Services", d: STORE },
  { kind: "row", href: "/premium", label: "Pricing", d: CROWN },
  { kind: "label", text: "Coming next" },
  { kind: "row", href: "/search", label: "Product Search", d: SEARCH },
  { kind: "row", href: "/escrow", label: "Protected Payment", d: SHIELD },
  { kind: "row", href: "/page/gadget-zone-bd", label: "Page Scanner", d: SCAN },
];

function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Pazebook home">
      <span className="logo-mark">P</span>
      <span className="logo-word">pazebook</span>
    </Link>
  );
}

/**
 * Two headers, one component:
 * - /owner* keeps the MuseTrade-style APP BAR (search pill, badged bell /
 *   inbox, menu dropdown) — dashboards are apps.
 * - Public pages get a MARKETING header: floating glass pill bar with logo,
 *   links, a "Start Selling" CTA and a round hamburger that opens a full
 *   menu sheet with icon-tile rows and a bottom CTA.
 */
const MEGA_COLS: { head: string; links: { name: string; line: string }[] }[] = [
  {
    head: "Sell",
    links: [
      { name: "AI Sales Agent", line: "Tap-first Messenger orders, COD confirmed" },
      { name: "Delivery Manager", line: "Courier bookings and tracking updates" },
    ],
  },
  {
    head: "Serve",
    links: [
      { name: "AI Receptionist", line: "Greets, answers and books — even after hours" },
      { name: "Mail & Support", line: "Problems sorted, replies drafted for you" },
    ],
  },
  {
    head: "Grow",
    links: [
      { name: "Marketing Assistant", line: "Post drafts from your real catalogue" },
      { name: "Daily Reports", line: "Sales, stock and unanswered — every day" },
    ],
  },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [userLabel, setUserLabel] = useState<{ name: string; email: string } | null>(null);
  const path = usePathname() || "/";
  const router = useRouter();
  const isOwner = path.startsWith("/owner") || path.startsWith("/admin");
  const badges = ownerBadges(DEMO_PAGES[0]);

  /* The signed-in user, for the account dropdown. Read on mount and
     whenever the route changes (login/logout happen via navigation). */
  useEffect(() => {
    try {
      const raw = localStorage.getItem("pz_user");
      setUserLabel(raw ? JSON.parse(raw) : null);
    } catch { setUserLabel(null); }
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setSheetOpen(false);
    setMegaOpen(false);
  }, [path]);

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMegaOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [megaOpen]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  if (isOwner) {
    return (
      <header className="site-header">
        <div className="header-inner appbar-inner">
          <Logo />

          <form className="app-search" action="/search" role="search">
            <LineIcon d={SEARCH} size={17} />
            <input name="q" type="search" placeholder="Search products, Pages…" aria-label="Search products and Pages" />
          </form>

          <nav className="header-nav" aria-label="Main">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href}>{l.label}</Link>
            ))}
          </nav>

          <div className="appbar-actions">
            <Link href="/owner" className="app-icon-btn" aria-label={`Notifications, ${badges.alerts} need attention`}>
              <LineIcon d={BELL} />
              {badges.alerts > 0 && <span className="app-badge">{badges.alerts}</span>}
            </Link>
            <Link href="/owner#activity" className="app-icon-btn" aria-label={`Inbox, ${badges.inbox} unanswered questions`}>
              <LineIcon d={INBOX} />
              {badges.inbox > 0 && <span className="app-badge">{badges.inbox}</span>}
            </Link>
            <button type="button" className="app-icon-btn" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              <LineIcon d={MENU} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <>
            <div className="app-menu-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
            <nav className="app-menu" aria-label="Account menu">
              {userLabel && (
                <div className="app-menu-user">
                  <strong>{userLabel.name}</strong>
                  <span>{userLabel.email}</span>
                </div>
              )}
              {APP_MENU_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={path === l.href ? "app-menu-item active" : "app-menu-item"}
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
              <div className="app-menu-sep" />
              <Link href="/owner#owner-settings" className="app-menu-item" onClick={() => setMenuOpen(false)}>
                Settings
              </Link>
              <button
                type="button"
                className="app-menu-item app-menu-logout"
                onClick={() => { setMenuOpen(false); logout(); router.push("/owner/login"); }}
              >
                Log out
              </button>
            </nav>
          </>
        )}
      </header>
    );
  }

  /* ------------------------- Marketing header ------------------------ */
  return (
    <>
      <header className="mkt-header">
        <div className="mkt-bar" onMouseLeave={() => setMegaOpen(false)}>
          <Logo />
          <nav className="mkt-nav" aria-label="Main">
            <span className="mkt-nav-item" onMouseEnter={() => setMegaOpen(true)}>
              <button
                type="button"
                className={megaOpen ? "mkt-nav-btn open" : "mkt-nav-btn"}
                aria-expanded={megaOpen}
                aria-haspopup="true"
                onClick={() => setMegaOpen((o) => !o)}
              >
                Services
                <svg className="caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 9.5 12 15.5 18 9.5" /></svg>
              </button>
            </span>
            <Link href="/premium" className={path === "/premium" ? "active" : undefined}>Pricing</Link>
          </nav>

          {megaOpen && (
            <div className="mega" onMouseEnter={() => setMegaOpen(true)}>
              <div className="mega-grid">
                {MEGA_COLS.map((col) => (
                  <div key={col.head}>
                    <p className="mega-col-head">{col.head}</p>
                    {col.links.map((l) => (
                      <Link key={l.name} href="/for-pages" className="mega-link" onClick={() => setMegaOpen(false)}>
                        <b>{l.name}</b>
                        <span>{l.line}</span>
                      </Link>
                    ))}
                  </div>
                ))}
                <div className="mega-feature">
                  <p className="mega-col-head">The Page Agent</p>
                  <b>One agent for your whole Page — you watch, approve and pause.</b>
                  <p>Connect your Page the official way, teach it your shop, test it in a sandbox, then switch it on.</p>
                  <StartAgentLink>Start your Page Agent →</StartAgentLink>
                </div>
              </div>
              <div className="mega-foot">
                <span>Coming next:</span>
                <Link href={`/page/gadget-zone-bd`} onClick={() => setMegaOpen(false)}>Page Scanner</Link>
                <Link href="/escrow" onClick={() => setMegaOpen(false)}>Protected Payment</Link>
                <Link href="/search" onClick={() => setMegaOpen(false)}>Product Search</Link>
              </div>
            </div>
          )}
          <div className="mkt-actions">
            <StartAgentLink className="btn btn-primary mkt-cta" />
            <button
              type="button"
              className="mkt-burger"
              aria-label="Open menu"
              aria-expanded={sheetOpen}
              onClick={() => setSheetOpen(true)}
            >
              <LineIcon d={MENU} size={21} />
            </button>
          </div>
        </div>
      </header>

      {sheetOpen && (
        <div className="sheet-backdrop" onClick={() => setSheetOpen(false)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-head">
              <Logo />
              <button type="button" className="sheet-close" aria-label="Close menu" onClick={() => setSheetOpen(false)}>
                <LineIcon d={CLOSE} size={19} />
              </button>
            </div>
            <nav className="sheet-nav" aria-label="Menu">
              {SHEET_ITEMS.map((item) =>
                item.kind === "label" ? (
                  <p key={item.text} className="sheet-group-label">{item.text}</p>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={path === item.href ? "sheet-row active" : "sheet-row"}
                    onClick={() => setSheetOpen(false)}
                  >
                    <span className="sheet-tile"><LineIcon d={item.d} size={21} /></span>
                    <span className="sheet-label">{item.label}</span>
                    <span className="sheet-chevron"><LineIcon d={CHEVRON} size={17} /></span>
                  </Link>
                )
              )}
            </nav>
            <div className="sheet-foot">
              <StartAgentLink className="btn btn-primary sheet-cta" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
