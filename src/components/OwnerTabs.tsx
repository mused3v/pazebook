"use client";

import Link from "next/link";

/**
 * Owner tab row (benchmark shell): pill-style selectable tabs with an
 * underline indicator, horizontally scrollable on phone. On the dashboard
 * the tabs switch sections in place (onSelect); on other owner pages they
 * navigate to the dashboard section / the Agent page.
 */
export const OWNER_TABS = [
  { id: "home", label: "Overview" },
  { id: "pages", label: "Pages" },
  { id: "agent", label: "Agent" },
  { id: "services", label: "Services" },
  { id: "orders", label: "Orders" },
  { id: "activity", label: "Activity" },
] as const;

export type OwnerTabId = (typeof OWNER_TABS)[number]["id"];

export default function OwnerTabs({
  active,
  onSelect,
}: {
  active: string;
  onSelect?: (id: OwnerTabId) => void;
}) {
  return (
    <div className="owner-tabs" role="tablist" aria-label="Owner sections">
      {OWNER_TABS.map((t) =>
        onSelect ? (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active === t.id}
            className={active === t.id ? "owner-tab active" : "owner-tab"}
            onClick={() => onSelect(t.id)}
          >
            {t.label}
            {t.id === "agent" && <span className="tab-new-dot" aria-hidden="true" />}
          </button>
        ) : (
          <Link
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            className={active === t.id ? "owner-tab active" : "owner-tab"}
            href={t.id === "agent" || t.id === "pages" ? "/owner/agent" : t.id === "services" ? "/owner/settings" : `/owner#${t.id}`}
          >
            {t.label}
            {t.id === "agent" && <span className="tab-new-dot" aria-hidden="true" />}
          </Link>
        ),
      )}
    </div>
  );
}
