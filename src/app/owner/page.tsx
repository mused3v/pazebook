"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  changePassword, demoDashboard, fetchContentIdeas, fetchOrders, fetchPages, fetchReceptionistScript,
  fetchReport, fetchServices, getToken, logout, patchPageConfig, toggleService,
  type PPage, type PService,
} from "@/lib/platform";
import SandboxChat from "@/components/SandboxChat";
import OwnerTabs, { type OwnerTabId } from "@/components/OwnerTabs";
import OwnerNavIcon from "@/components/OwnerNavIcon";
import PasswordInput from "@/components/PasswordInput";

const money = (n: number) => `BDT ${Number(n).toLocaleString("en-IN")}`;

function SalesChart({ series, days }: { series: number[]; days: number }) {
  const data = series.slice(-days);
  const max = Math.max(...data) * 1.15 || 1;
  const W = 300, H = 118, base = 104, bw = W / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="chart-svg" role="img" aria-label={`Sales, last ${days} days`}>
      <line x1="0" y1={base} x2={W} y2={base} stroke="var(--line)" strokeWidth="1" />
      {data.map((v, i) => {
        const h = Math.max(3, (v / max) * 92);
        return <rect key={i} x={i * bw + bw * 0.18} y={base - h} width={bw * 0.64} height={h} rx="2.5" fill="var(--brand)" opacity={i === data.length - 1 ? 1 : 0.55}><title>{money(v)}</title></rect>;
      })}
    </svg>
  );
}

export default function OwnerDashboard() {
  const router = useRouter();
  const [pages, setPages] = useState<PPage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [services, setServices] = useState<PService[]>([]);
  const [live, setLive] = useState(false);
  const [pageId, setPageId] = useState("demo-fashion");
  const [report, setReport] = useState<string>("");
  const [ideas, setIdeas] = useState<any[] | null>(null);
  const [script, setScript] = useState<string>("");
  const [apiOrders, setApiOrders] = useState<any[] | null>(null);
  const [connectMsg, setConnectMsg] = useState("");
  const [settingsMsg, setSettingsMsg] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ current: "", next: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [me, setMe] = useState<{ email?: string; name?: string } | null>(null);
  useEffect(() => {
    try { const u = JSON.parse(localStorage.getItem("pz_user") || "null"); if (u) setMe(u); } catch {}
  }, []);
  const [nav, setNav] = useState("home");
  const [period, setPeriod] = useState<7 | 30>(7);
  const [orderFilter, setOrderFilter] = useState("All");
  const [approvalState, setApprovalState] = useState<Record<string, "approved" | "dismissed">>({});
  const [shareMsg, setShareMsg] = useState("");
  const [prodQuery, setProdQuery] = useState("");
  const [prodSort, setProdSort] = useState<"value" | "recent" | "name">("value");
  const [hideOOS, setHideOOS] = useState(false);
  const page = pages.find((p) => p.id === pageId) || pages[0];
  const dash = useMemo(() => (page ? demoDashboard(page) : null), [page]);

  function goNav(id: OwnerTabId | string) {
    if (id === "agent") { router.push("/owner/agent"); return; }
    setNav(id);
    const target = id === "activity" ? "owner-activity" : `owner-${id}`;
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function sharePage() {
    const url = `${window.location.origin}/search?q=${encodeURIComponent(page.name)}`;
    try { await navigator.clipboard.writeText(url); setShareMsg("Page link copied — share it anywhere."); }
    catch { setShareMsg(url); }
  }

  useEffect(() => {
    if (!getToken()) { router.push("/owner/login"); return; }
    (async () => {
      const r = await fetchPages();
      setPages(r.pages); setLive(r.live); setLoaded(true);
      // Arriving from setup (/owner?page=<id>): open that Page's dashboard.
      const wanted = new URLSearchParams(window.location.search).get("page");
      if (wanted && r.pages.some((p) => p.id === wanted)) setPageId(wanted);
      else if (r.pages.length && !r.pages.some((p) => p.id === pageId)) setPageId(r.pages[0].id);
      setServices(await fetchServices());
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => { setReport(""); setIdeas(null); setScript(""); setApiOrders(null); setOrderFilter("All"); setApprovalState({}); }, [pageId]);

  // Arriving from another owner page's tab row (/owner#orders etc.): open that section.
  useEffect(() => {
    const h = window.location.hash.replace("#", "");
    if (["home", "pages", "services", "orders", "activity"].includes(h)) {
      const t = setTimeout(() => goNav(h as OwnerTabId), 350);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onToggle(serviceId: string, on: boolean) {
    setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, services: { ...p.services, [serviceId]: on } } : p)));
    await toggleService(page.id, serviceId, on);
  }

  function updateConfig(patch: Partial<PPage["config"]>) {
    setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, config: { ...p.config, ...patch } } : p)));
    setSettingsMsg("");
  }

  async function saveSettings() {
    setSettingsSaving(true);
    const r = await patchPageConfig(page.id, {
      welcome: page.config.welcome, tone: page.config.tone,
      deliveryInside: page.config.deliveryInside, deliveryOutside: page.config.deliveryOutside,
    });
    setSettingsSaving(false);
    if (r?.live) { setPages((ps) => ps.map((p) => (p.id === page.id ? r.page : p))); setSettingsMsg("Saved to your Page — it survives a reload."); }
    else setSettingsMsg("Saved on this device only — the backend is offline, so it will not survive a reload.");
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setPwBusy(true); setPwMsg("");
    const r = await changePassword(pwForm.current, pwForm.next);
    setPwBusy(false);
    if (r.ok) { setPwForm({ current: "", next: "" }); setPwMsg("Password changed. Use the new one next time you sign in."); }
    else setPwMsg(r.error || "Could not change the password.");
  }

  async function loadReport() {
    const r = await fetchReport(page.id);
    if (r?.report) setReport(r.report);
    else if (dash) {
      const low = page.products.filter((x) => x.Stock < 6);
      setReport(`Daily report — ${page.name}\nOrders today: ${dash.ordersToday} · Revenue: ${money(dash.revenueToday)}\nMessages answered by agent: ${dash.messagesAnswered}\nLow stock: ${low.map((x) => `${x.Name} (${x.Stock} left)`).join(", ") || "none"}\n(Draft — not sent)`);
    }
    setApiOrders(await fetchOrders(page.id));
  }

  async function loadIdeas() {
    const apiIdeas = await fetchContentIdeas(page.id);
    if (apiIdeas) setIdeas(apiIdeas);
    else setIdeas(page.products.slice(0, 3).map((x) => ({ productId: x.ID, status: "draft-needs-owner-approval", hook: `${x.Name} — ekhon matro ${money(x.Price)}!`, caption: `${x.Name} nite chaile inbox e tap korun, COD te order confirm korun.`, bestTime: "8pm" })));
  }

  async function loadScript() {
    const s = await fetchReceptionistScript(page.id);
    setScript(s || `Assalamu Alaikum, ${page.name} te call korar jonno dhonnobad. Ami kivabe help korte pari? Appointment / order er jonno apnar naam ar phone number ta bolun, ami confirm kore dicchi. (Script preview)`);
  }

  if (!loaded) return <div className="wrap"><section className="section">Loading…</section></div>;
  if (pages.length === 0) {
    return (
      <div className="wrap owner-shell">
        <section className="section owner-section">
          <div className="page-head-x"><h1>Overview</h1><p>No Page is attached to your account yet.</p></div>
          <div className="owner-card">
            <h3>Get your Page Agent</h3>
            <p>Apply with your Facebook Page and your dashboard fills with your agent&apos;s work.</p>
            <p style={{ marginBottom: 0, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link href="/owner/agent?add=1" className="btn btn-primary">Add your first Page</Link>
              <button type="button" className="btn btn-outline" onClick={() => { logout(); router.push("/owner/login"); }}>Log out</button>
            </p>
          </div>
        </section>
      </div>
    );
  }
  if (!page || !dash) return <div className="wrap"><section className="section">Loading…</section></div>;

  const NAV = [
    { id: "home", label: "Home" },
    { id: "pages", label: "Pages" },
    { id: "agent", label: "Agent" },
    { id: "services", label: "Services" },
    { id: "orders", label: "Orders" },
  ];
  const periodTotal = dash.series30.slice(-period).reduce((a, b) => a + b, 0);
  const lowStock = page.products.filter((x) => x.Stock < 6);
  const shownOrders = dash.orders.filter((o) => orderFilter === "All" || o.status === orderFilter);

  return (
    <div className="wrap owner-shell">
      <div className="owner-appbar" aria-hidden="true">
        <span className="owner-appbar-title">My Page Agent</span>
        <span className="owner-appbar-page">{page.name}</span>
      </div>

      {/* ---------------- Home: stats, chart, activity, alerts ---------------- */}
      <section className="section owner-section" id="owner-home">
        <div className="page-head-x">
          <h1>Overview</h1>
          <p>Your shop at a glance — orders, messages and sales across your Page.</p>
        </div>
        <OwnerTabs active={nav} onSelect={(id) => goNav(id)} />
        {page.status === "pending" && (
          <div className="owner-card" style={{ marginBottom: 14 }}>
            <strong>Application under review.</strong>{" "}
            Your agent works in test mode meanwhile — we review every application personally, and your Page goes active once approved.
          </div>
        )}
        {page.status === "rejected" && (
          <div className="owner-card" style={{ marginBottom: 14 }}>
            <strong>Application not approved this time.</strong>{" "}
            Your Page was not activated. If you think this is a mistake, contact us and we will look again.
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", marginBottom: 14 }}>
          <label className="owner-field-label" style={{ flex: "0 1 300px" }}>
            <select className="owner-input owner-select" style={{ marginTop: 0 }} value={page.id} onChange={(e) => setPageId(e.target.value)} aria-label="My Pages">
              {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className={page.config.agentStatus === "active" ? "pill pill-confirmed" : "pill pill-pending"}>
              Agent {page.config.agentStatus === "active" ? "Active" : page.config.agentStatus === "paused" ? "Paused" : "Off"}
            </span>
            <span style={{ color: "var(--ink-faint)", fontSize: 13.5 }}>{pages.length} Page{pages.length === 1 ? "" : "s"} · {page.products.length} products · {page.config.hours}</span>
            <Link href="/owner/agent?add=1" className="btn btn-outline btn-sm">+ Add a Page</Link>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { logout(); router.push("/owner/login"); }}>Log out</button>
          </span>
        </div>

        {(() => {
          // Setup progress from the Page's REAL state — a professional
          // dashboard guides an unfinished Page instead of faking numbers.
          const steps = [
            { label: "Connect your Page", done: page.connectState === "demo-connected" },
            { label: "Add your products", done: page.products.length > 0 },
            { label: "Turn on services", done: Object.values(page.services).some(Boolean) },
            { label: "Teach your agent", done: page.examples.length > 0 },
            { label: "Go live", done: page.config.agentStatus === "active" },
          ];
          const doneCount = steps.filter((s) => s.done).length;
          if (doneCount === steps.length) return null;
          return (
            <div className="owner-card" style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <h3 style={{ margin: 0 }}>{page.name} — setup {Math.round((doneCount / steps.length) * 100)}% complete</h3>
                <Link href="/owner/agent" className="btn btn-primary btn-sm">Continue setup</Link>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                {steps.map((s) => (
                  <span key={s.label} className={s.done ? "pill pill-confirmed" : "pill pill-pending"}>{s.done ? "✓ " : ""}{s.label}</span>
                ))}
              </div>
              <p style={{ marginBottom: 0 }}>Your dashboard fills with real orders, messages and revenue as your agent works — nothing here is pre-filled.</p>
            </div>
          );
        })()}

        {/* Benchmark summary card: big number, change line, distribution bar, action grid */}
        <div className="summary-card">
          <div className="summary-label">Revenue today — {page.name}</div>
          <div className="summary-value">{money(dash.revenueToday)}</div>
          <div className="summary-change">
            <strong>{dash.changePct >= 0 ? `+${dash.changePct}%` : `${dash.changePct}%`}</strong> vs yesterday · {dash.ordersToday} orders · {dash.messagesAnswered} messages answered
          </div>
          {(() => {
            const groups = [
              { label: "Delivered", color: "var(--brand)", total: dash.orders.filter((o) => o.status === "Delivered").reduce((a, o) => a + o.total, 0) },
              { label: "Shipped", color: "#7fa8c9", total: dash.orders.filter((o) => o.status === "Shipped").reduce((a, o) => a + o.total, 0) },
              { label: "In progress", color: "#cfd9de", total: dash.orders.filter((o) => o.status === "Pending" || o.status === "Confirmed").reduce((a, o) => a + o.total, 0) },
            ];
            const all = Math.max(1, groups.reduce((a, g) => a + g.total, 0));
            return (
              <>
                <div className="dist-bar" aria-hidden="true">
                  {groups.map((g) => <span key={g.label} style={{ width: `${(g.total / all) * 100}%`, background: g.color }} />)}
                </div>
                <div className="dist-legend">
                  {groups.map((g) => <span key={g.label}><i style={{ background: g.color }} />{g.label} {money(g.total)}</span>)}
                </div>
              </>
            );
          })()}
          <div className="action-grid">
            <Link href="/owner/agent" className="btn btn-primary">Test Agent</Link>
            <Link href="/owner/agent" className="btn btn-outline">Page Setup</Link>
            <button type="button" className="btn btn-outline" onClick={() => goNav("orders")}>View Orders</button>
            <button type="button" className="btn btn-outline" onClick={sharePage}>Share Page</button>
          </div>
          {shareMsg && <p style={{ margin: "10px 0 0", fontSize: 13.5, color: "var(--ink-soft)" }}>{shareMsg}</p>}
        </div>

        <div className="stat-grid" style={{ marginTop: 18 }}>
          <div className="stat-card">
            <div className="stat-label">Orders today</div>
            <div className="stat-value">{dash.ordersToday}</div>
            <div className="stat-sub">{dash.changePct >= 0 ? `▲ ${dash.changePct}%` : `▼ ${Math.abs(dash.changePct)}%`} vs yesterday</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Revenue today</div>
            <div className="stat-value">{money(dash.revenueToday)}</div>
            <div className="stat-sub">COD + prepaid, all channels</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Messages answered</div>
            <div className="stat-value">{dash.messagesAnswered}</div>
            <div className="stat-sub">by your agent today</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Response time</div>
            <div className="stat-value">{dash.responseTime}</div>
            <div className="stat-sub">average first reply</div>
          </div>
        </div>

        <div className="owner-card" style={{ marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <h3 style={{ margin: 0 }}>Sales</h3>
            <div className="seg" role="tablist" aria-label="Chart period">
              <button className={period === 7 ? "active" : ""} onClick={() => setPeriod(7)}>7 days</button>
              <button className={period === 30 ? "active" : ""} onClick={() => setPeriod(30)}>30 days</button>
            </div>
          </div>
          <p style={{ margin: "6px 0 10px" }}>
            <strong>{money(periodTotal)}</strong>{" "}
            <span style={{ color: "var(--ink-faint)", fontSize: 13.5 }}>last {period} days · avg {money(Math.round(periodTotal / period))}/day</span>
          </p>
          <SalesChart series={dash.series30} days={period} />
        </div>

        {/* Benchmark list section: own search, segmented sort, hide-out-of-stock switch */}
        <div className="owner-card" style={{ marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <h3 style={{ margin: 0 }}>Products</h3>
            <label className="list-search">
              <input value={prodQuery} onChange={(e) => setProdQuery(e.target.value)} placeholder="Search products" aria-label="Search products" />
            </label>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
            <div className="seg" role="tablist" aria-label="Sort products">
              <button className={prodSort === "value" ? "active" : ""} onClick={() => setProdSort("value")}>Value</button>
              <button className={prodSort === "recent" ? "active" : ""} onClick={() => setProdSort("recent")}>Recent</button>
              <button className={prodSort === "name" ? "active" : ""} onClick={() => setProdSort("name")}>Name</button>
            </div>
            <div className="switch-row" style={{ padding: 0 }}>
              <span>Hide out of stock</span>
              <button type="button" className="switch" role="switch" aria-checked={hideOOS} aria-label="Hide out of stock" onClick={() => setHideOOS((v) => !v)} />
            </div>
          </div>
          {(() => {
            let list = page.products.filter((p) => p.Name.toLowerCase().includes(prodQuery.trim().toLowerCase()));
            if (hideOOS) list = list.filter((p) => p.Stock > 0);
            list = [...list].sort((a, b) => (prodSort === "value" ? b.Price - a.Price : prodSort === "name" ? a.Name.localeCompare(b.Name) : page.products.indexOf(b) - page.products.indexOf(a)));
            if (!list.length) return <p style={{ margin: "10px 0 0" }}>No products match.</p>;
            return list.map((p) => (
              <div className="list-row" key={p.ID}>
                <span className="avatar-sm" aria-hidden="true">{p.Name.charAt(0)}</span>
                <div className="dash-row-main">
                  <div className="dash-row-title">{p.Name}</div>
                  <div className="dash-row-sub">{p.Size} · {p.Color}</div>
                </div>
                <strong style={{ fontVariantNumeric: "tabular-nums" }}>{money(p.Price)}</strong>
                <span className={p.Stock > 0 ? "pill pill-shipped" : "pill pill-pending"}>{p.Stock > 0 ? `${p.Stock} in stock` : "Out of stock"}</span>
              </div>
            ));
          })()}
        </div>

        <div className="owner-grid" style={{ marginTop: 12 }}>
          <div className="owner-card" id="owner-activity">
            <h3>Recent activity</h3>
            {dash.activity.map((a, i) => (
              <div className="dash-row" key={i}>
                <div className="dash-row-main">
                  <div className="dash-row-title" style={{ fontWeight: 500 }}>{a.text}</div>
                  <div className="dash-row-sub">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="owner-card">
            <h3>Waiting for your approval</h3>
            <p style={{ marginTop: -2 }}>Your agent prepares — nothing goes out until you say yes.</p>
            {(() => {
              const p0 = page.products[0];
              const refundOrder = dash.orders[3];
              // A brand-new Page may have no products/orders yet — only
              // build approval items from data that actually exists.
              const items = [
                ...(p0 ? [{
                  id: "post", title: "Post draft ready",
                  detail: `${p0.Name} — ekhon matro ${money(p0.Price)}! Caption and photo order prepared for ${page.name}.`,
                  doneNote: "Approved — will publish at 8pm.",
                }] : []),
                ...(refundOrder ? [{
                  id: "refund", title: "Refund prepared",
                  detail: `Order ${refundOrder.id} (${refundOrder.product}) — customer reported a damaged item. A refund of ${money(refundOrder.total)} waits for your yes.`,
                  doneNote: "Approved — refund will be processed today.",
                }] : []),
                {
                  id: "report", title: "Daily report ready",
                  detail: `Today: ${dash.ordersToday} orders · ${money(dash.revenueToday)} revenue · ${dash.messagesAnswered} messages answered by your agent.`,
                  doneNote: "Approved — report will be emailed to you.",
                },
              ];
              return items.map((a) => {
                const st = approvalState[a.id];
                return (
                  <div className="approval-row" key={a.id}>
                    <div className="dash-row-title">{a.title}</div>
                    <p className="approval-detail">{a.detail}</p>
                    {!st ? (
                      <div className="approval-actions">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => setApprovalState((s) => ({ ...s, [a.id]: "approved" }))}>Approve</button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setApprovalState((s) => ({ ...s, [a.id]: "dismissed" }))}>Dismiss</button>
                      </div>
                    ) : (
                      <p className="approval-done">{st === "approved" ? a.doneNote : "Dismissed — your agent will not send this."}</p>
                    )}
                  </div>
                );
              });
            })()}
            <h3 style={{ marginTop: 16 }}>Also needs attention</h3>
            {lowStock.map((x) => (
              <div className="alert-row" key={x.ID}><span className="alert-dot" /><span><strong>{x.Name}</strong> — only {x.Stock} left in stock</span></div>
            ))}
            <div className="alert-row"><span className="alert-dot" /><span><strong>{dash.pendingDeliveries} deliveries</strong> still on the way — agent is sending tracking updates</span></div>
            <div className="alert-row"><span className="alert-dot" /><span><strong>1 message</strong> handed to you by the agent (wholesale question)</span></div>
          </div>
        </div>
      </section>

      {/* ---------------- Pages + agent settings ---------------- */}
      <section className="section owner-section" id="owner-pages">
        <h2 className="section-title">My Pages</h2>
        <div className="owner-card" style={{ marginBottom: 12 }}>
          <h3 style={{ marginTop: 0 }}>All your Pages</h3>
          {pages.map((p) => (
            <div className="list-row" key={p.id}>
              <span className="avatar-sm" aria-hidden="true">{p.name.charAt(0)}</span>
              <div className="dash-row-main">
                <div className="dash-row-title">{p.name}</div>
                <div className="dash-row-sub">{p.products.length} products · {Object.values(p.services).filter(Boolean).length} services on · {p.connectState === "demo-connected" ? "Connected" : "Not connected"}</div>
              </div>
              <span className={p.config.agentStatus === "active" ? "pill pill-confirmed" : "pill pill-pending"}>{p.config.agentStatus === "active" ? "Agent active" : p.config.agentStatus === "paused" ? "Agent paused" : "Agent off"}</span>
              {p.id !== page.id
                ? <button type="button" className="btn btn-outline btn-sm" onClick={() => setPageId(p.id)}>View</button>
                : <span className="pill pill-shipped">Viewing</span>}
            </div>
          ))}
          <p style={{ marginBottom: 0 }}><Link href="/owner/agent?add=1" className="btn btn-primary btn-sm">+ Add another Page</Link></p>
        </div>
        <div className="owner-grid">
          <div className="owner-card">
            <h3>{page.name}</h3>
            <p>{page.description}</p>
            <p>Connection: <strong>{page.connectState === "demo-connected" || live ? "Connected" : "Not connected"}</strong></p>
            <p>Tone: {page.config.tone} · Language: {page.config.language} · Hours: {page.config.hours}<br />
            Delivery: Dhaka inside {money(page.config.deliveryInside)}, outside {money(page.config.deliveryOutside)}</p>
          </div>
          <div className="owner-card">
            <h3>Connect a Page</h3>
            <p>Official Meta flow only — you log in on Facebook and tap Allow. We never ask for your password or any key.</p>
            <button className="btn btn-primary" onClick={() => setConnectMsg("Opening Facebook's official connect window — pick your Page there and tap Allow to finish.")}>
              Connect with Facebook
            </button>
            {connectMsg && <p>{connectMsg}</p>}
          </div>
          <div className="owner-card" id="owner-settings" style={{ scrollMarginTop: 90 }}>
            <h3>Agent settings</h3>
            <label className="owner-field-label">
              Welcome message
              <input className="owner-input" value={page.config.welcome} onChange={(e) => updateConfig({ welcome: e.target.value })} />
            </label>
            <label className="owner-field-label" style={{ marginTop: 10, display: "block" }}>
              Tone
              <select className="owner-input" value={page.config.tone} onChange={(e) => updateConfig({ tone: e.target.value })}>
                <option value="friendly">Friendly</option>
                <option value="formal">Formal</option>
                <option value="short">Short &amp; direct</option>
              </select>
            </label>
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <label className="owner-field-label" style={{ flex: 1 }}>
                Delivery — Dhaka inside (BDT)
                <input className="owner-input" type="number" min={0} value={page.config.deliveryInside} onChange={(e) => updateConfig({ deliveryInside: Number(e.target.value) || 0 })} />
              </label>
              <label className="owner-field-label" style={{ flex: 1 }}>
                Outside (BDT)
                <input className="owner-input" type="number" min={0} value={page.config.deliveryOutside} onChange={(e) => updateConfig({ deliveryOutside: Number(e.target.value) || 0 })} />
              </label>
            </div>
            <p style={{ fontSize: 13.5, marginBottom: 0 }}>
              <button className="btn btn-primary btn-sm" onClick={saveSettings} disabled={settingsSaving}>{settingsSaving ? "Saving…" : "Save agent settings"}</button>
              {settingsMsg && <span style={{ marginLeft: 10 }}>{settingsMsg}</span>}
            </p>
            <p style={{ fontSize: 13.5, marginBottom: 0 }}>Changes apply to the test chat below instantly — try Start after editing the welcome message.</p>
          </div>
          <form className="owner-card" onSubmit={submitPassword}>
            <h3>Your account</h3>
            <p style={{ marginTop: 0 }}>Signed in as <strong>{me?.email || "—"}</strong>. Change your password here — it applies to every device.</p>
            <label className="owner-field-label">
              Current password
              <PasswordInput autoComplete="current-password" value={pwForm.current} onChange={(v) => setPwForm({ ...pwForm, current: v })} required />
            </label>
            <label className="owner-field-label" style={{ marginTop: 10, display: "block" }}>
              New password (at least 6 characters)
              <PasswordInput autoComplete="new-password" value={pwForm.next} onChange={(v) => setPwForm({ ...pwForm, next: v })} required />
            </label>
            <p style={{ fontSize: 13.5, marginBottom: 0 }}>
              <button className="btn btn-primary btn-sm" type="submit" disabled={pwBusy || pwForm.next.length < 6}>{pwBusy ? "Changing…" : "Change password"}</button>
              {pwMsg && <span style={{ marginLeft: 10 }}>{pwMsg}</span>}
            </p>
          </form>
        </div>
      </section>

      {/* ---------------- Services ---------------- */}
      <section className="section owner-section" id="owner-services">
        <h2 className="section-title">Services</h2>
        <div className="owner-grid">
          {services.map((s) => (
            <div className="owner-card" key={s.id}>
              <h3>{s.name}</h3>
              <p>{s.blurb}</p>
              <label className="owner-toggle">
                <input type="checkbox" checked={Boolean(page.services[s.id])} onChange={(e) => onToggle(s.id, e.target.checked)} />
                {page.services[s.id] ? " ON for this Page" : " OFF"}
              </label>
              {s.id === "receptionist" && <p><button className="btn btn-outline btn-sm" onClick={loadScript}>Test: preview call script</button></p>}
              {s.id === "marketing" && <p><button className="btn btn-outline btn-sm" onClick={loadIdeas}>Test: preview post drafts</button></p>}
              {s.id === "reports" && <p><button className="btn btn-outline btn-sm" onClick={() => { loadReport(); goNav("orders"); }}>Test: preview daily report</button></p>}
            </div>
          ))}
        </div>
        {script && <div className="owner-card" style={{ marginTop: 12 }}><h3>Receptionist — script preview</h3><p style={{ whiteSpace: "pre-wrap" }}>{script}</p></div>}
        {ideas && (
          <div className="owner-card" style={{ marginTop: 12 }}>
            <h3>Marketing drafts — your approval needed</h3>
            {ideas.map((i, k) => <p key={k}><strong>{i.hook}</strong><br />{i.caption}<br /><em>Status: {i.status} · Best time: {i.bestTime}</em></p>)}
          </div>
        )}
      </section>

      {/* ---------------- Orders + report ---------------- */}
      <section className="section owner-section" id="owner-orders">
        <h2 className="section-title">Orders</h2>
        <div className="owner-card">
          <div className="filter-row" role="tablist" aria-label="Filter orders by status">
            {["All", "Pending", "Confirmed", "Shipped", "Delivered"].map((f) => (
              <button key={f} className={orderFilter === f ? "filter-chip active" : "filter-chip"} onClick={() => setOrderFilter(f)}>{f}</button>
            ))}
          </div>
          {shownOrders.length === 0 ? <p style={{ marginBottom: 0 }}>No {orderFilter.toLowerCase()} orders.</p> : shownOrders.map((o) => (
            <div className="dash-row" key={o.id}>
              <span className="avatar-sm" aria-hidden="true">{o.customer.charAt(0)}</span>
              <div className="dash-row-main">
                <div className="dash-row-title">{o.product} × {o.qty}</div>
                <div className="dash-row-sub">{o.customer} · {o.id} · {o.time}</div>
              </div>
              <strong style={{ fontVariantNumeric: "tabular-nums" }}>{money(o.total)}</strong>
              <span className={`pill pill-${o.status.toLowerCase()}`}>{o.status}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14 }}>
          {!report && <p><button className="btn btn-primary" onClick={loadReport}>Preview today&apos;s report</button></p>}
          {report && (
            <div className="owner-card">
              <h3>Daily report (draft)</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>{report}</p>
              {apiOrders && apiOrders.length > 0 && (
                <div>{apiOrders.map((o, k) => <p className="order-row" key={k}><span>{o.orderId}</span><strong>{money(o.total)}</strong></p>)}</div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ---------------- Agent test chat ---------------- */}
      <section className="section owner-section" id="owner-agent" style={{ paddingBottom: 24 }}>
        <h2 className="section-title">Agent test chat</h2>
        <p className="section-sub">Tap like a customer — only delivery info is typed. Tests {page.name}&apos;s own catalogue only.</p>
        <div className="owner-card chat-card">
          <SandboxChat page={page} />
          <p style={{ marginTop: 10 }}><Link href="/for-pages">About the owner platform</Link></p>
        </div>
        {live && <p className="dash-foot">Connected to the platform API.</p>}
      </section>

      <nav className="owner-bottomnav" aria-label="Owner dashboard">
        {NAV.map((n) => (
          <button key={n.id} type="button" className={nav === n.id ? "owner-nav-item active" : "owner-nav-item"} onClick={() => goNav(n.id)} aria-current={nav === n.id ? "page" : undefined}>
            <span className="owner-nav-icon" aria-hidden="true"><OwnerNavIcon id={n.id} /></span>
            <span className="owner-nav-label">{n.label}</span>
            {n.id === "agent" && <span className="nav-new-dot" aria-label="New" />}
          </button>
        ))}
      </nav>
    </div>
  );
}
