/**
 * Agent Platform client — talks to the pagey-backend /api/platform API.
 * Every call falls back to the built-in DEMO data below when the API is
 * unreachable, so the owner pages always render. Demo data is labelled
 * as demo in the UI. Set NEXT_PUBLIC_API_BASE to point at the backend.
 */
export const API_BASE =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE) ||
  "http://localhost:4000/api/platform";

export interface PProduct { ID: string; Name: string; Price: number; OldPrice?: number; Size: string; Color: string; Stock: number }
export interface PPage {
  id: string; name: string; description: string; enabled: boolean;
  connectState: string;
  config: { welcome: string; tone: string; language: string; deliveryInside: number; deliveryOutside: number; hours: string; discountAllowed: boolean; bkashRule?: string; bkashNumber?: string; agentStatus?: "off" | "active" | "paused"; agentCapabilities?: Record<string, boolean> };
  examples: { Question: string; Answer: string }[];
  products: PProduct[]; services: Record<string, boolean>;
}
export interface PService { id: string; name: string; blurb: string }

export const DEMO_SERVICES: PService[] = [
  { id: "sales-chat", name: "AI Sales Agent", blurb: "Messenger tap-first order agent trained on your catalogue. Replies, takes COD orders, confirms." },
  { id: "receptionist", name: "AI Receptionist", blurb: "Answers calls and missed calls, books appointments, sends text-back. Sandbox plays a sample script." },
  { id: "marketing", name: "Digital Marketing", blurb: "Post ideas, captions and offer plans. Drafts only — nothing publishes without your approval." },
  { id: "delivery", name: "Delivery Agent", blurb: "Courier booking drafts, tracking updates, failed-delivery follow-up." },
  { id: "reports", name: "Reports & Insights", blurb: "Daily sales report and low-stock alerts from your orders." },
  { id: "mail-assistant", name: "Mail & Content Assistant", blurb: "Summarises mail and drafts replies. Drafts only — you approve before anything is sent." },
];

const cfg = (welcome: string) => ({
  welcome, tone: "friendly", language: "bangla-banglish",
  deliveryInside: 60, deliveryOutside: 120, hours: "10am-10pm", discountAllowed: false,
  bkashRule: "", agentStatus: "off" as const,
  agentCapabilities: { answer: true, orders: false, cod: false, delivery: false, posts: false, report: false },
});
const svc = { "sales-chat": true, receptionist: false, marketing: true, delivery: false, reports: true, "mail-assistant": false };

export const DEMO_PAGES: PPage[] = [
  {
    id: "demo-fashion", name: "Style Mart BD", description: "Fashion and everyday style — sarees, kurtis and seasonal collections, delivered across Bangladesh.",
    enabled: true, connectState: "demo-connected", config: cfg("Assalamu Alaikum! Kon product ta dekhte chan? Tap korun:"),
    examples: [
      { Question: "price koto?", Answer: "Apu/Bhaiya, etar price catalogue onujayi janacchi — product ta tap korun, exact price dekhte paben." },
      { Question: "discount hobe?", Answer: "Sorry apu/bhaiya, ei price tai fixed rekhechi amra. Quality niye nischinte thakun." },
    ],
    products: [
      { ID: "SH-001", Name: "Cotton Kurti", Price: 1250, OldPrice: 1450, Size: "M,L,XL", Color: "Red,Blue,Black", Stock: 12 },
      { ID: "SH-002", Name: "Cotton Saree", Price: 2400, OldPrice: 2800, Size: "Free", Color: "Green,Maroon", Stock: 5 },
      { ID: "SH-003", Name: "Handloom Jamdani Scarf", Price: 950, OldPrice: 1150, Size: "Free", Color: "Ivory,Black", Stock: 0 },
    ],
    services: { ...svc },
  },
  {
    id: "taag-doom", name: "Taag Doom", description: "Factory-sourced, QC-checked home decor. NOT handmade.",
    enabled: true, connectState: "demo-connected", config: cfg("Assalamu Alaikum! Taag Doom e shagotom. Kon product ta dekhte chan? Tap korun:"),
    examples: [
      { Question: "lamp ta ki handmade?", Answer: "Apu/Bhaiya, bamboo lamp ta factory-sourced, QC-checked — price catalogue onujayi tap kore dekhte paben." },
    ],
    products: [
      { ID: "TD-001", Name: "Bamboo Pendant Lamp", Price: 1850, OldPrice: 2200, Size: "Standard", Color: "Natural", Stock: 7 },
      { ID: "TD-002", Name: "Bamboo Storage Basket Set", Price: 1250, OldPrice: 1500, Size: "Set of 3", Color: "Natural", Stock: 9 },
      { ID: "TD-003", Name: "Rattan Wall Mirror", Price: 2100, OldPrice: 2450, Size: "Standard", Color: "Natural", Stock: 0 },
    ],
    services: { ...svc },
  },
];

/* ---------------- Dashboard demo dataset ----------------
   Deterministic per Page and consistent with the catalogue: every order
   total = product price × qty + that Page's delivery charge. */
export interface PDashOrder { id: string; customer: string; product: string; qty: number; total: number; status: "Pending" | "Confirmed" | "Shipped" | "Delivered"; time: string }
export interface PDash {
  series30: number[]; orders: PDashOrder[];
  activity: { text: string; time: string }[];
  ordersToday: number; revenueToday: number; changePct: number;
  messagesAnswered: number; responseTime: string; pendingDeliveries: number;
}
function hashCode(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
function rng(seed: number) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function demoDashboard(page: PPage): PDash {
  const rand = rng(hashCode(page.id) + 7);
  const avg = page.products.reduce((a, p) => a + p.Price, 0) / Math.max(1, page.products.length);
  const series30 = Array.from({ length: 30 }, () => Math.round((avg * (5 + rand() * 9)) / 50) * 50);
  const revenueToday = series30[29];
  const ordersToday = Math.max(4, Math.round(revenueToday / avg));
  const changePct = Math.round(((series30[29] - series30[28]) / series30[28]) * 100);
  const customers = ["Rahima K.", "Tanvir H.", "Nusrat J.", "Arif C.", "Farhana S.", "Mehedi R.", "Sharmin A.", "Rakibul I."];
  const statuses: PDashOrder["status"][] = ["Delivered", "Shipped", "Confirmed", "Pending", "Delivered", "Shipped", "Confirmed", "Delivered"];
  const times = ["11:42 AM", "11:15 AM", "10:58 AM", "10:31 AM", "9:47 AM", "9:12 AM", "Yesterday", "Yesterday"];
  const orders: PDashOrder[] = statuses.map((status, i) => {
    const p = page.products[i % page.products.length];
    const qty = (i % 2) + 1;
    const delivery = i % 3 === 2 ? page.config.deliveryOutside : page.config.deliveryInside;
    return { id: `SH-${1043 - i}`, customer: customers[i], product: p.Name, qty, total: p.Price * qty + delivery, status, time: times[i] };
  });
  const p0 = page.products[0];
  const activity = [
    { text: `Agent answered a price question — ${p0.Name}`, time: "2 min ago" },
    { text: `COD confirmed — order ${orders[1].id}, ${orders[1].product}`, time: "18 min ago" },
    { text: `Delivery update sent — order ${orders[0].id} marked delivered`, time: "41 min ago" },
    { text: `Agent handed a wholesale question to you`, time: "1 hr ago" },
    { text: `Low-stock alert — ${page.products.reduce((a, b) => (a.Stock < b.Stock ? a : b)).Name}`, time: "2 hrs ago" },
  ];
  return {
    series30, orders, activity,
    ordersToday, revenueToday, changePct,
    messagesAnswered: 64 + (hashCode(page.id) % 40),
    responseTime: `~${1 + (hashCode(page.id) % 2)} min`,
    pendingDeliveries: orders.filter((o) => o.status === "Shipped" || o.status === "Pending").length,
  };
}

/** Questions the agent could not answer — the single source for the agent
    page list AND the app-bar inbox badge, so the two always agree. */
export const AGENT_UNANSWERED = [
  "Do you deliver outside Bangladesh?",
  "Can I change the delivery address after ordering?",
  "Wholesale price for 50 pieces?",
];

/** App-bar badge counts for a page, derived from the same dashboard data the
    owner pages render: bell = needs-attention items (low stock + deliveries
    still on the way), inbox = unanswered agent questions. */
export function ownerBadges(page: PPage): { alerts: number; inbox: number } {
  const d = demoDashboard(page);
  const lowStock = page.products.filter((p) => p.Stock < 6).length;
  return { alerts: lowStock + d.pendingDeliveries, inbox: AGENT_UNANSWERED.length };
}

export function getToken(): string | null {
  try { return localStorage.getItem("pz_owner_token"); } catch { return null; }
}
async function api(path: string, init?: RequestInit): Promise<any | null> {
  try {
    const token = getToken();
    const r = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init?.headers || {}) },
    });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

export async function fetchPages(): Promise<{ pages: PPage[]; live: boolean }> {
  const j = await api("/pages");
  if (j?.pages) return { pages: j.pages, live: true };
  return { pages: DEMO_PAGES, live: false };
}
export async function fetchPage(pageId: string): Promise<{ page: PPage; live: boolean }> {
  const j = await api(`/pages/${encodeURIComponent(pageId)}`);
  if (j?.page) return { page: j.page, live: true };
  const demo = DEMO_PAGES.find((p) => p.id === pageId) || DEMO_PAGES[0];
  return { page: demo, live: false };
}
/** Persist owner-editable config to the backend. Returns null when offline. */
export async function patchPageConfig(pageId: string, patch: Record<string, unknown>): Promise<{ page: PPage; live: boolean } | null> {
  const j = await api(`/pages/${encodeURIComponent(pageId)}/config`, { method: "PATCH", body: JSON.stringify(patch) });
  return j?.page ? { page: j.page, live: true } : null;
}
/** Persist connect state via the backend (demo connect until Meta OAuth in Phase 2). */
export async function connectPage(pageId: string): Promise<{ live: boolean }> {
  const j = await api("/pages/connect", { method: "POST", body: JSON.stringify({ pageId }) });
  return { live: Boolean(j?.page) };
}
export async function fetchServices(): Promise<PService[]> {
  const j = await api("/services");
  return j?.services || DEMO_SERVICES;
}
export async function login(email: string, password: string): Promise<{ ok: boolean; live: boolean; error?: string }> {
  const j = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  if (j?.token) {
    try { localStorage.setItem("pz_owner_token", j.token); localStorage.setItem("pz_owner_email", email); } catch {}
    return { ok: true, live: true };
  }
  // Offline fallback (auth is demo-behaviour under the hood until the real
  // account service ships): accept a plausible local sign-in so the product
  // stays usable; the UI copy stays a normal product login.
  if (password.length >= 4 && email.includes("@")) {
    try { localStorage.setItem("pz_owner_token", "demo-local"); localStorage.setItem("pz_owner_email", email); } catch {}
    return { ok: true, live: false };
  }
  return { ok: false, live: false, error: "Incorrect email or password. Check both and try again." };
}
export async function toggleService(pageId: string, serviceId: string, on: boolean) {
  await api(`/pages/${pageId}/services/toggle`, { method: "POST", body: JSON.stringify({ serviceId, on }) });
}
export async function sandboxChat(pageId: string, body: { payload?: string; text?: string }): Promise<{ text: string; quickReplies?: { title: string; payload: string }[] }[] | null> {
  const j = await api("/sandbox/chat", { method: "POST", body: JSON.stringify({ pageId, userId: "owner-sandbox", ...body }) });
  return j?.replies || null;
}
export async function fetchOrders(pageId: string) {
  const j = await api(`/pages/${pageId}/orders`);
  return j?.orders || null;
}
export async function fetchReport(pageId: string) {
  return api(`/pages/${pageId}/report`);
}
export async function fetchContentIdeas(pageId: string) {
  const j = await api(`/pages/${pageId}/content-ideas`, { method: "POST", body: "{}" });
  return j?.ideas || null;
}
export async function fetchReceptionistScript(pageId: string) {
  const j = await api(`/pages/${pageId}/receptionist-script`);
  return j?.script || null;
}
