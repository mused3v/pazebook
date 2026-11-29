/**
 * Agent Platform client — talks to the pagey-backend /api/platform API.
 * Every call falls back to the built-in DEMO data below when the API is
 * unreachable, so the owner pages always render. Demo data is labelled
 * as demo in the UI. Set NEXT_PUBLIC_API_BASE to point at the backend.
 */
export const API_BASE =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE) ||
  "https://pagey-backend-production.up.railway.app/api/platform";

export interface PProduct { ID: string; Name: string; Price: number; OldPrice?: number; Size: string; Color: string; Stock: number }
export interface PPage {
  id: string; name: string; description: string; enabled: boolean;
  connectState: string;
  status?: "pending" | "active" | "rejected";
  verified?: boolean; verifyCode?: string;
  sample?: boolean; ownerId?: string; pageUrl?: string; category?: string;
  config: { welcome: string; tone: string; language: string; deliveryInside: number; deliveryOutside: number; hours: string; discountAllowed: boolean; bkashRule?: string; bkashNumber?: string; maxDiscountPct?: number; handoverPhone?: string; followUpHours?: number; stopWords?: string[]; agentStatus?: "off" | "active" | "paused"; agentCapabilities?: Record<string, boolean>;
    /* Config v2 (2026-11-29) — mirrors the backend PageConfig. */
    freeDeliveryAbove?: number; minOrder?: number; deliveryEtaInside?: string; deliveryEtaOutside?: string;
    advanceOutside?: number; returnPolicy?: string; negotiationStyle?: "fixed" | "flexible";
    replyLength?: "short" | "balanced" | "detailed"; emojiUse?: boolean; upsell?: boolean;
    afterHoursMode?: "agent" | "collect" | "notice"; afterHoursMessage?: string;
    followUpMessage?: string; followUpMax?: number; fallbackMode?: "knowledge-only" | "best-effort"; reportTime?: string };
  examples: { Question: string; Answer: string; Topic?: string }[];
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
  bkashRule: "", agentStatus: "active" as const, /* sample shops are shown working */
  stopWords: ["lagbe na", "stop", "pore"],
  agentCapabilities: { answer: true, orders: false, cod: false, delivery: false, posts: false, report: false },
  /* Config v2 defaults — the sample shops show the new powers in the demo. */
  freeDeliveryAbove: 2000, minOrder: 0, deliveryEtaInside: "24 hours", deliveryEtaOutside: "2-3 days",
  advanceOutside: 200, returnPolicy: "7 diner moddhe return hobe — product unused thakte hobe, receipt lagbe.",
  negotiationStyle: "fixed" as const, replyLength: "balanced" as const, emojiUse: true, upsell: true,
  afterHoursMode: "agent" as const, afterHoursMessage: "", followUpMessage: "", followUpMax: 2,
  fallbackMode: "knowledge-only" as const, reportTime: "21:00",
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
  if (!page.products.length) {
    // A brand-new applicant Page has no catalogue yet — zeroed dashboard,
    // no fake orders. (Mirrors the backend's pageStats guard.)
    return {
      series30: Array(30).fill(0), orders: [],
      activity: [{ text: `Application received for ${page.name} — agent setup started`, time: "just now" }],
      ordersToday: 0, revenueToday: 0, changePct: 0,
      messagesAnswered: 0, responseTime: "—", pendingDeliveries: 0,
    };
  }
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
    /* Sample totals obey the Page's own free-delivery rule, like the engine. */
    const sub = p.Price * qty;
    const free = (page.config.freeDeliveryAbove || 0) > 0 && sub >= (page.config.freeDeliveryAbove || 0);
    const delivery = free ? 0 : (i % 3 === 2 ? page.config.deliveryOutside : page.config.deliveryInside);
    return { id: `SH-${1043 - i}`, customer: customers[i], product: p.Name, qty, total: sub + delivery, status, time: times[i] };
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

/* ---------------- Accounts & sessions (real auth) ----------------
   The backend (pagey-backend /api/platform) owns accounts: scrypt-hashed
   passwords, JWT sessions, roles admin/owner, per-owner page scoping.
   The session (token + user) persists in localStorage — this is a real
   app now. The LOCAL FALLBACK below runs ONLY when the API cannot be
   reached at all (network failure): it keeps the UI reviewable offline
   and is clearly a local mode — the backend never accepts its token. */
export interface PUser { id: string; email: string; name: string; role: "admin" | "owner" }
const ADMIN_EMAIL = "mused3v@gmail.com";

export function getUser(): PUser | null {
  try { const raw = localStorage.getItem("pz_user"); return raw ? (JSON.parse(raw) as PUser) : null; } catch { return null; }
}
export function setSession(token: string, user: PUser) {
  try {
    localStorage.setItem("pz_owner_token", token);
    localStorage.setItem("pz_owner_email", user.email);
    localStorage.setItem("pz_user", JSON.stringify(user));
  } catch {}
}
export function logout() {
  try {
    localStorage.removeItem("pz_owner_token");
    localStorage.removeItem("pz_owner_email");
    localStorage.removeItem("pz_user");
  } catch {}
}

export interface PUsage { pageId: string; events: number; taps: number; geminiCalls: number; orders: number; orderValueBDT: number }
export async function fetchUsage(pageId: string): Promise<PUsage | null> {
  const j = await api(`/pages/${encodeURIComponent(pageId)}/usage`);
  return j?.pageId ? (j as PUsage) : null;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<{ ok: boolean; error?: string }> {
  const j = await api("/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) });
  if (j?.ok) return { ok: true };
  return { ok: false, error: j?.error || "Could not change the password — is the backend reachable?" };
}

type AuthResult =
  | { kind: "ok"; data: any }
  | { kind: "http"; status: number; error?: string; fieldErrors?: Record<string, string> }
  | { kind: "network" };
async function authCall(path: string, body: unknown): Promise<AuthResult> {
  try {
    const r = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => null);
    if (r.ok) return { kind: "ok", data: j };
    return { kind: "http", status: r.status, error: j?.error, fieldErrors: j?.fieldErrors };
  } catch { return { kind: "network" }; }
}

/* Pages created through the application form while the API was
   unreachable live here (local fallback mode only). */
function localPages(): PPage[] {
  try { return JSON.parse(localStorage.getItem("pz_local_pages") || "[]") as PPage[]; } catch { return []; }
}
function saveLocalPage(p: PPage) {
  try {
    const list = localPages().filter((x) => x.id !== p.id);
    localStorage.setItem("pz_local_pages", JSON.stringify([...list, p]));
  } catch {}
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
  // Local fallback (API unreachable): admin sees the sample portfolio +
  // any locally-applied pages; an owner sees only their own local pages.
  const user = getUser();
  const mine = localPages();
  if (user?.role === "admin") return { pages: [...DEMO_PAGES, ...mine.filter((p) => !DEMO_PAGES.some((d) => d.id === p.id))], live: false };
  return { pages: mine, live: false };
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
/** Add another Page to the logged-in owner's account (multi-page). */
export async function createPage(input: { pageName: string; pageUrl: string; category: string }): Promise<{ page: PPage; live: boolean } | null> {
  const j = await api("/pages", { method: "POST", body: JSON.stringify(input) });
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
export async function login(email: string, password: string): Promise<{ ok: boolean; live: boolean; user?: PUser; error?: string }> {
  const r = await authCall("/auth/login", { email, password });
  if (r.kind === "ok" && r.data?.token && r.data?.user) {
    setSession(r.data.token, r.data.user as PUser);
    return { ok: true, live: true, user: r.data.user as PUser };
  }
  if (r.kind === "http") {
    // The API answered — a 401 is a real "wrong credentials", never a fallback.
    return { ok: false, live: true, error: r.error || "Incorrect email or password. Check both and try again." };
  }
  // LOCAL FALLBACK MODE (API unreachable only): plausible local sign-in so
  // the product stays reviewable offline. The backend never accepts this
  // token; role is inferred from the admin email for review purposes.
  if (password.length >= 4 && email.includes("@")) {
    const user: PUser = {
      id: "local-user", email,
      name: email.split("@")[0] || "Owner",
      role: email.trim().toLowerCase() === ADMIN_EMAIL ? "admin" : "owner",
    };
    setSession("local-session", user);
    return { ok: true, live: false, user };
  }
  return { ok: false, live: false, error: "Incorrect email or password. Check both and try again." };
}

export interface ApplicationInput {
  ownerName: string; email: string; password: string; phone: string;
  pageName: string; pageUrl: string; category: string; services: string[]; note?: string;
}
export async function applyForAgent(input: ApplicationInput): Promise<{
  ok: boolean; live: boolean; user?: PUser; page?: PPage; error?: string; fieldErrors?: Record<string, string>;
}> {
  const r = await authCall("/applications", input);
  if (r.kind === "ok" && r.data?.token) {
    setSession(r.data.token, r.data.user as PUser);
    return { ok: true, live: true, user: r.data.user as PUser, page: r.data.page as PPage };
  }
  if (r.kind === "http") return { ok: false, live: true, error: r.error, fieldErrors: r.fieldErrors };
  // LOCAL FALLBACK MODE (API unreachable only): build the account + page
  // locally so the applicant still lands in the setup dashboard.
  const user: PUser = { id: `local-${Date.now()}`, email: input.email, name: input.ownerName, role: "owner" };
  const serviceState: Record<string, boolean> = {};
  for (const s of DEMO_SERVICES) serviceState[s.id] = input.services.includes(s.id);
  const page: PPage = {
    id: `local-${input.pageName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "page"}`,
    name: input.pageName, description: `${input.category} — applied by ${input.ownerName}.`,
    enabled: true, connectState: "not-connected", status: "pending",
    pageUrl: input.pageUrl, category: input.category, ownerId: user.id,
    config: {
      welcome: `Assalamu Alaikum! ${input.pageName} e shagotom. Kon product ta dekhte chan? Tap korun:`,
      tone: "friendly", language: "bangla-banglish", deliveryInside: 60, deliveryOutside: 120,
      hours: "10am-10pm", discountAllowed: false, bkashRule: "", agentStatus: "off",
      agentCapabilities: { answer: true, orders: false, cod: false, delivery: false, posts: false, report: false },
    },
    examples: [], products: [], services: serviceState,
  };
  setSession("local-session", user);
  saveLocalPage(page);
  return { ok: true, live: false, user, page };
}

/* ------------------------------ Admin ------------------------------ */
export interface AdminOverview {
  totals: { owners: number; pages: number; pendingApplications: number; applications: number; ordersToday: number; revenueToday: number; messagesAnswered: number; liveOrders: number; liveOrderValueBDT: number };
  activity: { text: string; time: string; pageId?: string; pageName?: string }[];
}
export interface AdminPageRow {
  id: string; name: string; status: string; sample: boolean; connectState: string; agentStatus: string;
  ownerId: string; ownerName: string; ownerEmail: string; category: string; pageUrl: string;
  verified?: boolean; verifyCode?: string;
  ordersToday: number; revenueToday: number; messagesAnswered: number; products: number;
}
export interface AdminApplication {
  id: string; userId: string; pageId: string; ownerName: string; email: string; phone: string;
  pageName: string; pageUrl: string; category: string; services: string[]; note?: string;
  status: "pending" | "approved" | "rejected"; createdAt: string;
}

export async function fetchAdminOverview(): Promise<{ overview: AdminOverview; live: boolean }> {
  const j = await api("/admin/overview");
  if (j?.totals) return { overview: j as AdminOverview, live: true };
  // Local fallback: aggregates over the sample portfolio only.
  const stats = DEMO_PAGES.map((p) => demoDashboard(p));
  return {
    live: false,
    overview: {
      totals: {
        owners: 0, pages: DEMO_PAGES.length, pendingApplications: 0, applications: 0,
        ordersToday: stats.reduce((a, s) => a + s.ordersToday, 0),
        revenueToday: stats.reduce((a, s) => a + s.revenueToday, 0),
        messagesAnswered: stats.reduce((a, s) => a + s.messagesAnswered, 0),
        liveOrders: 0, liveOrderValueBDT: 0,
      },
      activity: DEMO_PAGES.flatMap((p) => demoDashboard(p).activity.map((a) => ({ ...a, pageId: p.id, pageName: p.name }))).slice(0, 12),
    },
  };
}
export async function fetchAdminPages(): Promise<{ pages: AdminPageRow[]; live: boolean }> {
  const j = await api("/admin/pages");
  if (j?.pages) return { pages: j.pages as AdminPageRow[], live: true };
  return {
    live: false,
    pages: DEMO_PAGES.map((p) => {
      const d = demoDashboard(p);
      return {
        id: p.id, name: p.name, status: "active", sample: true, connectState: p.connectState,
        agentStatus: p.config.agentStatus || "off", ownerId: "admin", ownerName: "Pazebook Admin",
        ownerEmail: ADMIN_EMAIL, category: "", pageUrl: "",
        ordersToday: d.ordersToday, revenueToday: d.revenueToday, messagesAnswered: d.messagesAnswered,
        products: p.products.length,
      };
    }),
  };
}
export async function fetchAdminPage(id: string): Promise<any | null> {
  return api(`/admin/pages/${encodeURIComponent(id)}`);
}
export async function fetchAdminApplications(): Promise<{ applications: AdminApplication[]; live: boolean }> {
  const j = await api("/admin/applications");
  if (j?.applications) return { applications: j.applications as AdminApplication[], live: true };
  return { applications: [], live: false };
}
export async function decideApplication(id: string, decision: "approve" | "reject"): Promise<{ ok: boolean; error?: string }> {
  /* Raw fetch: the admin must see WHY a decision failed (e.g. the
     ownership gate), which the null-on-error api() helper would hide. */
  try {
    const token = getToken();
    const r = await fetch(`${API_BASE}/admin/applications/${encodeURIComponent(id)}/${decision}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: "{}",
    });
    const j = await r.json().catch(() => null);
    if (r.ok && j?.application) return { ok: true };
    return { ok: false, error: j?.error || "Could not save — the backend is unreachable." };
  } catch { return { ok: false, error: "Could not save — the backend is unreachable." }; }
}
/** Admin confirms the ownership code was found in the Page's About. */
export async function verifyPageAdmin(pageId: string): Promise<boolean> {
  const j = await api(`/admin/pages/${encodeURIComponent(pageId)}/verify`, { method: "POST", body: "{}" });
  return Boolean(j?.page?.verified);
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
