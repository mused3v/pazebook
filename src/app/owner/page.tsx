"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  DEMO_PAGES, fetchContentIdeas, fetchOrders, fetchPages, fetchReceptionistScript,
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
    send(`Order confirm hoyeche! (Demo sandbox order — not saved to a live shop)\nTotal COD: ${money(total)} — delivery man ke payment korben.\nDhonnobad!`);
    return out;
  }
  if (["hi", "hello", "salam", "price", "dam"].includes(text.toLowerCase())) { list(); return out; }
  const ex = page.examples.find((e) => text.toLowerCase().includes(e.Question.replace("?", "").split(" ")[0].toLowerCase()));
  send(ex ? ex.Answer : "Ek minute apu/bhaiya, seller ke check kore janacchi. (Sandbox: typed questions use Gemini on the live backend.)");
  return out;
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
  const [orders, setOrders] = useState<any[] | null>(null);
  const [connectMsg, setConnectMsg] = useState("");
  const [nav, setNav] = useState("home");
  const sess = useRef<Sess>({ step: "start" });
  const chatRef = useRef<HTMLDivElement>(null);
  const page = pages.find((p) => p.id === pageId) || pages[0];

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

  useEffect(() => { sess.current = { step: "start" }; setMsgs([]); setReport(""); setIdeas(null); setScript(""); setOrders(null); }, [pageId]);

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

  async function loadReport() {
    const r = await fetchReport(page.id);
    if (r?.report) setReport(r.report);
    else {
      const o = orders || [];
      setReport(`Daily report — ${page.name} (demo data)\nOrders in sandbox session: ${o.length}\nLow stock (<6): ${page.products.filter((x) => x.Stock < 6).map((x) => `${x.Name} (${x.Stock})`).join(", ") || "none"}\n[Draft only — owner reviews before it is sent anywhere]`);
    }
    setOrders(await fetchOrders(page.id));
  }

  async function loadIdeas() {
    const apiIdeas = await fetchContentIdeas(page.id);
    if (apiIdeas) setIdeas(apiIdeas);
    else setIdeas(page.products.slice(0, 3).map((x) => ({ productId: x.ID, status: "draft-needs-owner-approval", hook: `${x.Name} — ekhon matro ${money(x.Price)}!`, caption: `${x.Name} nite chaile inbox e tap korun, COD te order confirm korun.`, bestTime: "8pm" })));
  }

  async function loadScript() {
    const s = await fetchReceptionistScript(page.id);
    setScript(s || `Assalamu Alaikum, ${page.name} te call korar jonno dhonnobad. Ami kivabe help korte pari? Appointment / order er jonno apnar naam ar phone number ta bolun, ami confirm kore dicchi. [Sandbox script preview — no real call is made]`);
  }

  if (!page) return <div className="wrap"><section className="section">Loading…</section></div>;

  const NAV = [
    { id: "home", label: "Home", icon: "⌂" },
    { id: "pages", label: "Pages", icon: "▤" },
    { id: "services", label: "Services", icon: "⚙" },
    { id: "agent", label: "Agent", icon: "✦" },
    { id: "orders", label: "Orders", icon: "☰" },
  ];

  return (
    <div className="wrap owner-shell">
      <div className="owner-appbar" aria-hidden="true">
        <span className="owner-appbar-title">My Page Agent</span>
        <span className="owner-appbar-page">{page.name} · {live ? "Live" : "Demo"}</span>
      </div>
      <section className="section owner-section" id="owner-home">
        <h1 className="section-title" style={{ fontSize: 26 }}>My Page Agent</h1>
        <p className="section-sub">
          {live ? "Connected to the live platform API." : "Demo mode — the platform API is not reachable, so built-in demo data is shown and clearly labelled."}{" "}
          Sandbox only: nothing here posts, emails, pays or refunds.
        </p>
        <label className="owner-field-label">
          My Pages{" "}
          <select className="owner-input owner-select" value={page.id} onChange={(e) => setPageId(e.target.value)}>
            {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </section>

      <section className="section owner-section" id="owner-pages">
        <div className="owner-grid">
          <div className="owner-card">
            <h3>{page.name}</h3>
            <p>{page.description}</p>
            <p>Connection: <strong>{page.connectState === "demo-connected" ? "Demo connected" : "Not connected"}</strong></p>
            <p>Tone: {page.config.tone} · Language: {page.config.language} · Hours: {page.config.hours}<br />
            Delivery: Dhaka inside {money(page.config.deliveryInside)}, outside {money(page.config.deliveryOutside)}</p>
          </div>
          <div className="owner-card">
            <h3>Connect a Page</h3>
            <p>Official Meta flow only: you log in on Facebook yourself, choose your Page, and tap Allow. Pazebook never asks for your Facebook password, OTP, or developer key.</p>
            <button className="btn btn-primary" onClick={() => setConnectMsg("Demo: in production this button opens Facebook's official connect window. No real Page is connected in the sandbox.")}>
              Connect with Facebook
            </button>
            {connectMsg && <p>{connectMsg}</p>}
          </div>
        </div>
      </section>

      <section className="section owner-section" id="owner-services">
        <h2 className="section-title">Services — test each one, then switch it on</h2>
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
        {script && <div className="owner-card" style={{ marginTop: 12 }}><h3>Receptionist — sandbox script</h3><p style={{ whiteSpace: "pre-wrap" }}>{script}</p></div>}
        {ideas && (
          <div className="owner-card" style={{ marginTop: 12 }}>
            <h3>Marketing drafts — your approval needed</h3>
            {ideas.map((i, k) => <p key={k}><strong>{i.hook}</strong><br />{i.caption}<br /><em>Status: {i.status} · Best time: {i.bestTime}</em></p>)}
          </div>
        )}
      </section>

      <section className="section owner-section" id="owner-orders">
        <h2 className="section-title">Orders &amp; daily report</h2>
        <p className="section-sub">A draft for your review — it is not sent anywhere until you approve it.</p>
        {!report && <p><button className="btn btn-primary" onClick={loadReport}>Preview today&apos;s report</button></p>}
        {report && (
          <div className="owner-card">
            <h3>Daily report (draft)</h3>
            <p style={{ whiteSpace: "pre-wrap" }}>{report}</p>
            {orders && (
              orders.length === 0
                ? <p>Orders from the live API this session: 0 — sandbox orders you confirm in the test chat below appear in a live shop, not in demo data.</p>
                : <div>{orders.map((o, k) => <p className="order-row" key={k}><span>{o.orderId}</span><strong>{money(o.total)}</strong></p>)}</div>
            )}
          </div>
        )}
      </section>

      <section className="section owner-section" id="owner-agent" style={{ paddingBottom: 48 }}>
        <h2 className="section-title">Agent test chat — sandbox</h2>
        <p className="section-sub">Tap like a customer. Only delivery info is typed. This tests {page.name}&apos;s own catalogue — no other Page&apos;s data is ever mixed in.</p>
        <div className="owner-card chat-card">
          <div className="chat-box" ref={chatRef}>
            {msgs.length === 0 && <p className="section-sub">Tap Start to begin the demo conversation.</p>}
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
