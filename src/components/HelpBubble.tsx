"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Thin line icons only — no filled or coloured icon art. */
function LineIcon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const CHAT = "M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1-5.1A8.5 8.5 0 1 1 21 11.5z";
const CLOSE = "M6 6l12 12 M18 6L6 18";
const SHIELD = "M12 3.5 5 6v5.2c0 4.6 3 7.6 7 9.3 4-1.7 7-4.7 7-9.3V6l-7-2.5z M9 11.6l2.2 2.2L15.4 9.6";
const STORE = "M4 7.5 5.6 3.5h12.8L20 7.5 M4 7.5h16 M4 7.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7.5 M9.5 20v-5.5h5V20";
const CROWN = "M5 19h14 M5.5 16.5 4 7l5 3.6L12 5l3 5.6L20 7l-1.5 9.5h-13z";
const CHEVRON = "M9.5 5.5 16 12l-6.5 6.5";

const LINKS = [
  { href: "/escrow", label: "How Protected Payment works", d: SHIELD },
  { href: "/for-pages", label: "Selling on Pazebook", d: STORE },
  { href: "/premium", label: "Free vs Premium", d: CROWN },
];

/**
 * Floating help bubble for public pages (hidden on /owner*, which has its
 * own navigation). Opens a small panel with real internal help links.
 */
export default function HelpBubble() {
  const [open, setOpen] = useState(false);
  const path = usePathname() || "/";

  useEffect(() => {
    setOpen(false);
  }, [path]);

  if (path.startsWith("/owner")) return null;

  return (
    <div className="help-wrap">
      {open && (
        <div className="help-panel" role="dialog" aria-label="Help">
          <p className="help-title">Questions?</p>
          <p className="help-sub">
            Message us on Messenger for the fastest reply — or start with a guide:
          </p>
          <nav className="help-links" aria-label="Help guides">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="help-link" onClick={() => setOpen(false)}>
                <span className="sheet-tile"><LineIcon d={l.d} size={19} /></span>
                <span className="help-link-label">{l.label}</span>
                <span className="sheet-chevron"><LineIcon d={CHEVRON} size={15} /></span>
              </Link>
            ))}
          </nav>
        </div>
      )}
      <button
        type="button"
        className="help-bubble"
        aria-label={open ? "Close help" : "Open help"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <LineIcon d={open ? CLOSE : CHAT} size={23} />
      </button>
    </div>
  );
}
