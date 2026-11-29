/** Line icons for the owner bottom navigation — one consistent stroke
 *  style everywhere (replaces the old unicode glyphs, which rendered
 *  differently on every phone). */
const PATHS: Record<string, string> = {
  home: "M3.5 10.8 12 3.5l8.5 7.3 M5.8 9.3V20a.8.8 0 0 0 .8.8h3.9a.8.8 0 0 0 .8-.8v-5.2a.8.8 0 0 1 .8-.8h.6a.8.8 0 0 1 .8.8V20a.8.8 0 0 0 .8.8h3.9a.8.8 0 0 0 .8-.8V9.3",
  pages: "M5 4.5h14a.8.8 0 0 1 .8.8V19a.8.8 0 0 1-.8.8H5A.8.8 0 0 1 4.2 19V5.3A.8.8 0 0 1 5 4.5z M4.2 9.5h15.6 M9 4.5v15.3",
  agent: "M12 3.6l1.7 4.9 4.9 1.7-4.9 1.7L12 16.8l-1.7-4.9-4.9-1.7 4.9-1.7L12 3.6z M18.8 15.9l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z",
  orders: "M6.5 5h13 M6.5 12h13 M6.5 19h13",
};

const CIRCLES: Record<string, { cx: number; cy: number; r: number }[]> = {
  services: [
    { cx: 9, cy: 6.5, r: 2.1 },
    { cx: 15, cy: 12, r: 2.1 },
    { cx: 8, cy: 17.5, r: 2.1 },
  ],
  orders: [
    { cx: 3.8, cy: 5, r: 0.4 },
    { cx: 3.8, cy: 12, r: 0.4 },
    { cx: 3.8, cy: 19, r: 0.4 },
  ],
};

const LINES: Record<string, string> = {
  services: "M3.5 6.5h3.4 M11.1 6.5h9.4 M3.5 12h9.4 M17.1 12h3.4 M3.5 17.5h2.4 M10.1 17.5h10.4",
};

export default function OwnerNavIcon({ id, size = 21 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[id] && <path d={PATHS[id]} />}
      {LINES[id] && <path d={LINES[id]} />}
      {(CIRCLES[id] || []).map((c, i) => (
        <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={id === "orders" ? "currentColor" : "none"} />
      ))}
    </svg>
  );
}
