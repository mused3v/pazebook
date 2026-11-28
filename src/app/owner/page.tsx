"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  DEMO_PAGES, demoDashboard, fetchContentIdeas, fetchOrders, fetchPages, fetchReceptionistScript,
  fetchReport, fetchServices, getToken, sandboxChat, toggleService,
  type PPage, type PService,
} from "@/lib/platform";

interface Msg { from: "bot" | "user"; text: string; quick?: { title: string; payload: string }[] }
interface Sess { step: string; productId?: string; size?: string; color?: string; qty?: number; area?: string; total?: number }

const money = (n: number) => `BDT ${Number(n).toLocaleString("en-IN")}`;

/** Local demo engine — mirrors the backend tap flow so the sandbox works offline. */
function localReply(page: PPage, s: Sess, input: { payload?: string; text?: string }): Msg[] {
  const out: Msg[] = [];
  const send = (text: string, quick?: { title: string; payload: string }[]) => out.push({ from: "bot", text, quick });
  const prod = (id?: string) => page.products.find((p) => p.ID === id);
  const split = (v?: string) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
  const list = () => send(page.config.welcome, page.products.map((p) => ({ title: p.Name, payload: `PRODUCT_${p.ID}` })));
  const qty = () => { s.step = "qty"; send("Koyta niben?", [1, 2, 3].map((q) => ({ title: String(q), payload: `QTY_${q}` }))); };
  const color = (p: any) => { const cs = split(p?.Color); if (cs.length) { s.step = "color"; send("Color select korun:", cs.map((c) => ({ title: c, payload: `COLOR_${c}` }))); } else qty(); };
  const p = input.payload;
  if (p) {
    if (p === "LIST") list();
    else if (p.startsWith("PRODUCT_")) { const x = prod(p.slice(8)); if (x) { s.productId = x.ID; send(`${x.Name}\nPrice: ${money(x.Price)}${x.OldPrice ? ` (age chilo ${money(x.OldPrice)})` : ""}\nStock: ${x.Stock}`, [{ title: "Order Now", payload: `ORDER_${x.ID}` }, { title: "Other Products", payload: "LIST" }]); } }
    else if (p.startsWith("ORDER_")) { const x = prod(p.slice(6)); if (x) { s.productId = x.ID; const ss = split(x.Size); if (ss.length <= 1) { s.size = ss[0] || "Standard"; color(x); } else { s.step = "size"; send("Size select korun:", ss.map((z) => ({ title: z, payload: `SIZE_${z}` }))); } } }
    else if (p.startsWith("SIZE_")) { s.size = p.slice(5); color(prod(s.productId)); }
    else if (p.startsWith("COLOR_")) { s.color = p.slice(6); qty(); }
    else if (p.startsWith("QTY_")) { s.qty = Number(p.slice(4)); s.step = "area"; send("Delivery area select korun:", [{ title: "Dhaka Inside", payload: "AREA_inside" }, { title: "Dhaka Outside", payload: "AREA_outside" }]); }
    else if (p.startsWith("AREA_")) { s.area = p.slice(5); const x = prod(s.productId)!; const d = s.area === "inside" ? page.config.deliveryInside : page.config.deliveryOutside; s.total = x.Price * (s.qty || 1) + d; s.step = "confirm"; send(`Order Summary:\n${x.Name} | ${s.size || ""} ${s.color || ""} x${s.qty || 1}\nPrice: ${money(x.Price * (s.qty || 1))}\nDelivery: ${money(d)}\nTotal COD: ${money(s.total)}`, [{ title: "✓ Confirm Order", payload: "CONFIRM" }, { title: "✗ Cancel", payload: "CANCEL" }]); }
    else if (p === "CONFIRM") { s.step = "delivery"; send("Order confirm korte apnar naam, phone number ar full address ta ek message e likhun. Sudhu eitukui type korte hobe."); }
    else if (p === "CANCEL") { Object.keys(s).forEach((k) => delete (s as any)[k]); s.step = "start"; send("Order cancel kora hoyeche. Abar dekhte chaile product tap korun."); }
    return out;
  }
  const text = (input.text || "").trim();
  if (s.step === "delivery") {
    const phone = (text.match(/01\d{9}/) || [""])[0];
    if (!phone) { send("Phone number ta pelam na apu/bhaiya. 01 diye shuru 11 digit number shoho naam ar address ta abar likhun."); return out; }
    const total = s.total || 0; Object.keys(s).forEach((k) => delete (s as any)[k]); s.step = "done";
    send(`Order confirm hoyeche!\nTotal COD: ${money(total)} — delivery man ke payment korben.\nDhonnobad!`);
    return out;
  }
  if (["hi", "hello", "salam", "price", "dam"].includes(text.toLowerCase())) { list(); return out; }
  const ex = page.examples.find((e) => text.toLowerCase().includes(e.Question.replace("?", "").split(" ")[0].toLowerCase()));
  send(ex ? ex.Answer : "Ek minute apu/bhaiya, seller ke check kore janacchi.");
  return out;
}

function SalesChart({ series, days }: { series: number[]; days: number }) {
  const data = series.slice(-days);
  const max = Math.max(...data) * 1.15;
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
  const [pages, setPages] = useState<PPage[]>(DEMO_PAGES);
  const [services, setServices] = useState<PService[]>([]);
  const [live, setLive] = useState(false);
  const [pageId, setPageId] = useState("demo-fashion");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [report, setReport] = useState<string>("");
  const [ideas, setIdeas] = useState<any[] | null>(null);
  const [script, setScript] = useState<string>("");
  const [apiOrders, setApiOrders] = useState<any[] | null>(null);
  const [connectMsg, setConnectMsg] = useState("");
  const [nav, setNav] = useState("home");
  const [period, setPeriod] = useState<7 | 30>(7);
  const [orderFilter, setOrderFilter] = useState("All");
  const sess = useRef<Sess>({ step: "start" });
  const chatRef = useRef<HTMLDivElement>(null);
  const page = pages.find((p) => p.id === pageId) || pages[0];
  const dash = useMemo(() => (page ? demoDashboard(page) : null), [page]);

  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  function goNav(id: string) {
    setNav(id);
    document.getElementById(`owner-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => {
    if (!getToken()) { router.push("/owner/login"); return; }
    (async () => {
      const r = await fetchPages();
      setPages(r.pages); setLive(r.live);
      setServices(await fetchServices());
    })();
  }, [router]);

  useEffect(() => { sess.current = { step: "start" }; setMsgs([]); setReport(""); setIdeas(null); setScript(""); setApiOrders(null); setOrderFilter("All"); }, [pageId]);

  async function act(input: { payload?: string; text?: string }, label?: string) {
    if (label) setMsgs((m) => [...m, { from: "user", text: label }]);
    const apiReplies = await sandboxChat(page.id, input);
    if (apiReplies) {
      setMsgs((m) => [...m, ...apiReplies.map((r) => ({ from: "bot" as const, text: r.text, quick: r.quickReplies }))]);
    } else {
      setMsgs((m) => [...m, ...localReply(page, sess.current, input)]);
    }
  }

  async function onToggle(serviceId: string, on: boolean) {
    setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, services: { ...p.services, [serviceId]: on } } : p)));
    await toggleService(page.id, serviceId, on);
  }

  function updateConfig(patch: Partial<PPage["config"]>) {
    setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, config: { ...p.config, ...patch } } : p)));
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

  if (!page || !dash) return <div className="wrap"><section className="section">Loading…</section></div>;

  const NAV = [
    { id: "home", label: "Home", icon: "⌂" },
    { id: "pages", label: "Pages", icon: "▤" },
    { id: "services", label: "Services", icon: "⚙" },
    { id: "agent", label: "Agent", icon: "✦" },
    { id: "orders", label: "Orders", icon: "☰" },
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
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
          <h1 className="section-title" style={{ fontSize: 24, margin: 0 }}>My Page Agent</h1>
          <label className="owner-field-label" style={{ flex: "0 1 300px" }}>
            <select className="owner-input owner-select" style={{ marginTop: 0 }} value={page.id} onChange={(e) => setPageId(e.target.value)} aria-label="My Pages">
              {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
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

        <div className="owner-grid" style={{ marginTop: 12 }}>
          <div className="owner-card">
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
            <h3>Needs your attention</h3>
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
        <h2 className="section-title">My Page</h2>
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
            <button className="btn btn-primary" onClick={() => setConnectMsg("Connect opens Facebook's official login window — no Page is connected from this preview.")}>
              Connect with Facebook
            </button>
            {connectMsg && <p>{connectMsg}</p>}
          </div>
          <div className="owner-card">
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
            <p style={{ fontSize: 13.5, marginBottom: 0 }}>Changes apply to the test chat below instantly — try Start after editing the welcome message.</p>
          </div>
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
          <div className="chat-box" ref={chatRef}>
            {msgs.length === 0 && <p className="section-sub">Tap Start to begin the conversation.</p>}
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "bot" ? "chat-msg chat-bot" : "chat-msg chat-user"}>
                <span style={{ whiteSpace: "pre-wrap" }}>{m.text}</span>
                {m.quick && (
                  <span className="chat-quick">
                    {m.quick.map((q) => (
                      <button key={q.payload} className="btn btn-outline btn-sm" onClick={() => act({ payload: q.payload }, q.title)}>{q.title}</button>
                    ))}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="chat-composer">
            <button className="btn btn-primary chat-start" onClick={() => act({ payload: "LIST" }, "Start")}>Start</button>
            <input className="owner-input chat-input" placeholder="Type a question, or your name, phone, address at the delivery step…" value={draft}
              enterKeyHint="send"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && draft.trim()) { act({ text: draft.trim() }, draft.trim()); setDraft(""); } }} />
            <button className="btn btn-outline chat-send" onClick={() => { if (draft.trim()) { act({ text: draft.trim() }, draft.trim()); setDraft(""); } }}>Send</button>
          </div>
          <p style={{ marginTop: 10 }}><Link href="/for-pages">About the owner platform</Link></p>
        </div>
        <p className="dash-foot">{live ? "Connected to the live platform API." : "Demo data — connect your Page to see live numbers."}</p>
      </section>

      <nav className="owner-bottomnav" aria-label="Owner dashboard">
        {NAV.map((n) => (
          <button key={n.id} type="button" className={nav === n.id ? "owner-nav-item active" : "owner-nav-item"} onClick={() => goNav(n.id)} aria-current={nav === n.id ? "page" : undefined}>
            <span className="owner-nav-icon" aria-hidden="true">{n.icon}</span>
            <span className="owner-nav-label">{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
