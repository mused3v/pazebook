"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AGENT_UNANSWERED, createPage, demoDashboard, connectPage, fetchPage, fetchPages, getToken, patchPageConfig, type PPage,
} from "@/lib/platform";
import SandboxChat from "@/components/SandboxChat";
import OwnerTabs from "@/components/OwnerTabs";

const money = (n: number) => `BDT ${Number(n).toLocaleString("en-IN")}`;

const CAPABILITIES: { id: string; name: string; blurb: string }[] = [
  { id: "answer", name: "Answer messages", blurb: "Reply to customer messages instantly, in your shop's voice." },
  { id: "orders", name: "Take orders", blurb: "Tap-first ordering from your catalogue — customers only type delivery info." },
  { id: "cod", name: "Confirm COD", blurb: "Confirm every cash-on-delivery order before it is packed." },
  { id: "delivery", name: "Delivery updates", blurb: "Send tracking and delivery status updates to buyers." },
  { id: "posts", name: "Suggest posts", blurb: "Prepare post ideas and captions as drafts for your approval." },
  { id: "report", name: "Daily report", blurb: "A short sales and stock report to you every day." },
];

const UNANSWERED = AGENT_UNANSWERED;

type StepKey = "connect" | "teach" | "choose" | "test" | "live";

/** Standalone add-a-Page form for an account with no Pages yet —
 *  on success the page list is refetched by reloading the setup. */
function AddFirstPageForm() {
  const [form, setForm] = useState({ pageName: "", pageUrl: "", category: "Fashion" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const r = await createPage(form);
    setBusy(false);
    if (!r?.page) { setMsg("Could not add the Page — check the name and link, then try again."); return; }
    window.location.reload();
  }
  return (
    <form className="owner-card" onSubmit={submit}>
      <h3 style={{ marginTop: 0 }}>Add your Facebook Page</h3>
      <div style={{ display: "grid", gap: 10 }}>
        <label className="owner-field-label">Page name
          <input className="owner-input" value={form.pageName} onChange={(e) => setForm({ ...form, pageName: e.target.value })} required placeholder="e.g. Style Mart BD" />
        </label>
        <label className="owner-field-label">Page link
          <input className="owner-input" value={form.pageUrl} onChange={(e) => setForm({ ...form, pageUrl: e.target.value })} required placeholder="facebook.com/yourpage" inputMode="url" />
        </label>
        <label className="owner-field-label">Category
          <select className="owner-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["Fashion", "Home & Living", "Gadgets", "Food", "Beauty", "Services", "Other"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>
      {msg && <p className="owner-error">{msg}</p>}
      <p style={{ marginBottom: 0 }}><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Adding…" : "Add Page & start setup"}</button></p>
    </form>
  );
}

export default function PageAgentSetup() {
  const router = useRouter();
  const [pages, setPages] = useState<PPage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [live, setLive] = useState(false);
  const [pageId, setPageId] = useState("demo-fashion");
  const [done, setDone] = useState<Record<StepKey, boolean>>({ connect: false, teach: false, choose: false, test: false, live: false });
  const [caps, setCaps] = useState<Record<string, boolean>>({ answer: true, orders: false, cod: false, delivery: false, posts: false, report: false });
  const [bkashRule, setBkashRule] = useState("");
  const [teachSaved, setTeachSaved] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [teachMsg, setTeachMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"off" | "active" | "paused">("off");
  const [showSetup, setShowSetup] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ pageName: "", pageUrl: "", category: "Fashion" });
  const [addMsg, setAddMsg] = useState("");
  const [adding, setAdding] = useState(false);

  const page = pages.find((p) => p.id === pageId) || pages[0];
  const dash = useMemo(() => (page ? demoDashboard(page) : null), [page]);

  /** Apply one page's backend config as the page state (survives reload when live). */
  function applyLivePage(p: PPage) {
    setPages((ps) => { const known = ps.some((x) => x.id === p.id); return known ? ps.map((x) => (x.id === p.id ? p : x)) : [...ps, p]; });
    setBkashRule(p.config.bkashRule || "");
    if (p.config.agentCapabilities) setCaps(p.config.agentCapabilities);
    if (p.config.agentStatus) setStatus(p.config.agentStatus);
    setDone((d) => ({ ...d, connect: p.connectState === "demo-connected", live: (p.config.agentStatus || "off") !== "off" }));
  }

  useEffect(() => {
    if (!getToken()) { router.push("/owner/login"); return; }
    if (new URLSearchParams(window.location.search).get("welcome") === "1") setWelcome(true);
    if (new URLSearchParams(window.location.search).get("add") === "1") setShowAdd(true);
    (async () => {
      const r = await fetchPages();
      setPages(r.pages); setLive(r.live); setLoaded(true);
      // An applicant's page is not the default sample page — select theirs.
      if (r.pages.length && !r.pages.some((p) => p.id === pageId)) setPageId(r.pages[0].id);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  // Switching page: re-read that page's persisted config from the API when live.
  useEffect(() => {
    if (!live) return;
    (async () => { const one = await fetchPage(pageId); if (one.live) applyLivePage(one.page); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId, live]);

  if (!loaded) return <div className="wrap"><section className="section">Loading…</section></div>;
  if (pages.length === 0) {
    return (
      <div className="wrap owner-shell">
        <section className="section owner-section">
          <div className="page-head-x"><h1>Your Page, now Agentic.</h1><p>No Page is attached to your account yet.</p></div>
          <AddFirstPageForm />
        </section>
      </div>
    );
  }
  if (!page || !dash) return <div className="wrap"><section className="section">Loading…</section></div>;

  const completed = Object.values(done).filter(Boolean).length;
  const pct = Math.round((completed / 5) * 100);
  const chosenCaps = CAPABILITIES.filter((c) => caps[c.id]);

  function updateConfig(patch: Partial<PPage["config"]>) {
    setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, config: { ...p.config, ...patch } } : p)));
  }
  function mark(key: StepKey) { setDone((d) => ({ ...d, [key]: true })); }

  async function saveTeach() {
    setSaving(true);
    const patch = { deliveryInside: page.config.deliveryInside, deliveryOutside: page.config.deliveryOutside, bkashRule, tone: page.config.tone };
    const r = await patchPageConfig(page.id, patch);
    setSaving(false);
    if (r?.live) { applyLivePage(r.page); setTeachMsg("Saved to your Page — it survives a reload. Try it in Step 4 — delivery totals and tone use these settings."); }
    else setTeachMsg("Saved on this device only — the backend is offline, so it will not survive a reload. Try it in Step 4 — delivery totals and tone use these settings.");
    mark("teach"); setTeachSaved(true);
  }

  async function saveChoices() {
    setSaving(true);
    const r = await patchPageConfig(page.id, { agentCapabilities: caps });
    setSaving(false);
    if (r?.live) applyLivePage(r.page);
    setSaveMsg(r?.live ? "Choices saved to your Page." : "Choices saved on this device only — backend offline.");
    mark("choose");
  }

  async function connect() {
    if (live) { const r = await connectPage(page.id); if (r.live) { mark("connect"); setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, connectState: "demo-connected" as const } : p))); return; } }
    mark("connect");
  }

  async function setAgentStatus(next: "active" | "paused") {
    if (live) await patchPageConfig(page.id, { agentStatus: next });
    setStatus(next);
  }

  async function activate() {
    if (live) await patchPageConfig(page.id, { agentStatus: "active" });
    mark("live");
    setStatus("active");
    setShowSetup(false);
    // Setup done — the owner lands on this Page's dashboard.
    router.push(`/owner?page=${encodeURIComponent(page.id)}`);
  }

  /** Multi-page owners: add another Facebook Page to the same account,
   *  then set it up with the same five steps. */
  async function addPage(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true); setAddMsg("");
    const r = await createPage(addForm);
    setAdding(false);
    if (!r?.page) { setAddMsg("Could not add the Page — check the name and link, then try again."); return; }
    setPages((ps) => [...ps, r.page]);
    setPageId(r.page.id);
    setDone({ connect: false, teach: false, choose: false, test: false, live: false });
    setStatus("off");
    setShowSetup(true);
    setShowAdd(false);
    setAddForm({ pageName: "", pageUrl: "", category: "Fashion" });
  }

  const NAV = [
    { id: "home", label: "Home", icon: "⌂", href: "/owner" },
    { id: "pages", label: "Pages", icon: "▤", href: "/owner" },
    { id: "agent", label: "Agent", icon: "✦", href: "/owner/agent" },
    { id: "services", label: "Services", icon: "⚙", href: "/owner" },
    { id: "orders", label: "Orders", icon: "☰", href: "/owner" },
  ];

  const stepHead = (n: number, key: StepKey, title: string, sub: string) => (
    <div className="step-head">
      <span className={done[key] ? "step-badge done" : "step-badge"} aria-hidden="true">{done[key] ? "✓" : n}</span>
      <div>
        <h3 style={{ margin: 0 }}>{title}</h3>
        <p style={{ margin: "2px 0 0" }}>{sub}</p>
      </div>
      {done[key] && <span className="pill pill-confirmed" style={{ marginLeft: "auto" }}>Done</span>}
    </div>
  );

  return (
    <div className="wrap owner-shell">
      <div className="owner-appbar" aria-hidden="true">
        <span className="owner-appbar-title">Page Agent</span>
        <span className="owner-appbar-page">{page.name}</span>
      </div>

      <section className="section owner-section" style={{ paddingBottom: 24 }}>
        <div className="page-head-x">
          <h1>Your Page, now Agentic.</h1>
          <p>An AI agent that answers messages, takes orders, and grows your Page — trained only on your shop.</p>
        </div>
        <OwnerTabs active="agent" />
        {welcome && (
          <div className="owner-card" style={{ marginTop: 14, borderColor: "var(--brand)" }}>
            <strong>Application received.</strong>{" "}
            Your agent setup is below — connect, teach, choose and test it now. We review every application personally before your Page goes active.
          </div>
        )}
        {!welcome && page.status === "pending" && (
          <div className="owner-card" style={{ marginTop: 14 }}>
            <strong>Application under review.</strong>{" "}
            Your setup works in test mode meanwhile — we review every application personally, and your Page goes active once approved.
          </div>
        )}
        {page.status === "rejected" && (
          <div className="owner-card" style={{ marginTop: 14 }}>
            <strong>Application not approved this time.</strong>{" "}
            Your Page was not activated. If you think this is a mistake, contact us and we will look again.
          </div>
        )}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
          <p style={{ margin: 0 }}><Link href="/owner">← Dashboard</Link></p>
          <label className="owner-field-label" style={{ flex: "0 1 300px" }}>
            <select className="owner-input owner-select" style={{ marginTop: 0 }} value={page.id} onChange={(e) => setPageId(e.target.value)} aria-label="My Pages">
              {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAdd((v) => !v)}>+ Add a Page</button>
        </div>

        {showAdd && (
          <form className="owner-card" style={{ marginTop: 14 }} onSubmit={addPage}>
            <h3 style={{ marginTop: 0 }}>Add another Facebook Page</h3>
            <p>One account can run agents for many Pages — each Page gets its own catalogue, tone and rules.</p>
            <div style={{ display: "grid", gap: 10 }}>
              <label className="owner-field-label">Page name
                <input className="owner-input" value={addForm.pageName} onChange={(e) => setAddForm({ ...addForm, pageName: e.target.value })} required placeholder="e.g. Style Mart BD" />
              </label>
              <label className="owner-field-label">Page link
                <input className="owner-input" value={addForm.pageUrl} onChange={(e) => setAddForm({ ...addForm, pageUrl: e.target.value })} required placeholder="facebook.com/yourpage" inputMode="url" />
              </label>
              <label className="owner-field-label">Category
                <select className="owner-input" value={addForm.category} onChange={(e) => setAddForm({ ...addForm, category: e.target.value })}>
                  {["Fashion", "Home & Living", "Gadgets", "Food", "Beauty", "Services", "Other"].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
            </div>
            {addMsg && <p className="owner-error">{addMsg}</p>}
            <p style={{ marginBottom: 0, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="submit" className="btn btn-primary" disabled={adding}>{adding ? "Adding…" : "Add Page & set it up"}</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
            </p>
          </form>
        )}

        {status !== "off" && !showSetup ? (
          /* ---------------- Control room ---------------- */
          <>
            <div className="owner-card" style={{ marginTop: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <h3 style={{ margin: 0 }}>Your Agent is {status === "active" ? "working" : "paused"}</h3>
                <span className={status === "active" ? "pill pill-confirmed" : "pill pill-pending"}>{status === "active" ? "Active" : "Paused"}</span>
                <span style={{ marginLeft: "auto", display: "inline-flex", gap: 10, flexWrap: "wrap" }}>
                  {status === "active"
                    ? <button className="btn btn-outline btn-sm" onClick={() => setAgentStatus("paused")}>Pause agent</button>
                    : <button className="btn btn-primary btn-sm" onClick={() => setAgentStatus("active")}>Resume agent</button>}
                  <button className="btn btn-outline btn-sm" onClick={() => setShowSetup(true)}>View setup</button>
                  <Link href={`/owner?page=${encodeURIComponent(page.id)}`} className="btn btn-primary btn-sm">Open dashboard</Link>
                </span>
              </div>
              <p style={{ marginBottom: 0 }}>
                Yesterday your Agent answered <strong>{dash.messagesAnswered} messages</strong> and took{" "}
                <strong>{dash.ordersToday} orders</strong> for {page.name} — response time {dash.responseTime}.
              </p>
            </div>

            <div className="stat-grid" style={{ marginTop: 12 }}>
              <div className="stat-card">
                <div className="stat-label">Messages answered</div>
                <div className="stat-value">{dash.messagesAnswered}</div>
                <div className="stat-sub">yesterday, by your agent</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Orders taken</div>
                <div className="stat-value">{dash.ordersToday}</div>
                <div className="stat-sub">from Messenger, tap-first</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Revenue yesterday</div>
                <div className="stat-value">{money(dash.revenueToday)}</div>
                <div className="stat-sub">COD + prepaid</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Doing now</div>
                <div className="stat-value" style={{ fontSize: 17, paddingTop: 5 }}>{chosenCaps.length} jobs</div>
                <div className="stat-sub">{chosenCaps.map((c) => c.name).join(" · ") || "Answer messages"}</div>
              </div>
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
                <h3>Questions your Agent could not answer</h3>
                <p>These were handed to you — answer once, and teach the answer in setup if it repeats.</p>
                {UNANSWERED.map((q) => (
                  <div className="alert-row" key={q}><span className="alert-dot" /><span>{q}</span></div>
                ))}
                <p style={{ marginBottom: 0 }}><Link href="/owner">Open dashboard →</Link></p>
              </div>
            </div>
            {live && <p className="dash-foot">Connected to the platform API.</p>}
          </>
        ) : (
          /* ---------------- Onboarding: 5 steps ---------------- */
          <>
            <div className="owner-card" style={{ marginTop: 18 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
                <strong>Your Agent is {pct}% ready</strong>
                <span style={{ color: "var(--ink-faint)", fontSize: 13.5 }}>{completed} of 5 steps</span>
              </div>
              <div className="agent-progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Agent setup progress">
                <span className="agent-progress-fill" style={{ width: `${pct}%` }} />
              </div>
              {status !== "off" && (
                <p style={{ marginBottom: 0 }}>
                  Your Agent is {status}. <button className="text-link-btn" onClick={() => setShowSetup(false)}>Back to control room →</button>
                </p>
              )}
            </div>

            {/* Step 1 — Connect */}
            <div className="owner-card step-card">
              {stepHead(1, "connect", "Connect your Page", "The official Facebook connect — you log in on Facebook and tap Allow.")}
              <p>We never ask for your Facebook password or any key. You can disconnect any time.</p>
              {done.connect ? (
                <p style={{ marginBottom: 0 }}><strong>{page.name}</strong> is connected. <button className="text-link-btn" onClick={() => setDone((d) => ({ ...d, connect: false }))}>Disconnect</button></p>
              ) : (
                <button className="btn btn-primary" onClick={connect}>Connect with Facebook</button>
              )}
            </div>

            {/* Step 2 — Teach */}
            <div className="owner-card step-card">
              {stepHead(2, "teach", "Teach your Agent", "Your catalogue, your delivery rules, your voice. It learns only from your shop.")}
              <p>
                Catalogue: <strong>{page.products.length} products loaded</strong> from {page.name} —{" "}
                {page.products.map((p) => `${p.Name} (${money(p.Price)})`).join(" · ")}.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <label className="owner-field-label" style={{ flex: "1 1 180px" }}>
                  Delivery — Dhaka inside (BDT)
                  <input className="owner-input" type="number" min={0} value={page.config.deliveryInside} onChange={(e) => { updateConfig({ deliveryInside: Number(e.target.value) || 0 }); setTeachSaved(false); }} />
                </label>
                <label className="owner-field-label" style={{ flex: "1 1 180px" }}>
                  Delivery — outside Dhaka (BDT)
                  <input className="owner-input" type="number" min={0} value={page.config.deliveryOutside} onChange={(e) => { updateConfig({ deliveryOutside: Number(e.target.value) || 0 }); setTeachSaved(false); }} />
                </label>
              </div>
              <label className="owner-field-label" style={{ display: "block", marginTop: 10 }}>
                bKash rule
                <input className="owner-input" placeholder="e.g. No advance inside Dhaka; BDT 200 advance by bKash for outside orders" value={bkashRule} onChange={(e) => { setBkashRule(e.target.value); setTeachSaved(false); }} />
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                <span style={{ fontWeight: 600 }}>Tone</span>
                <span className="seg" role="tablist" aria-label="Agent tone">
                  <button className={page.config.tone !== "formal" ? "active" : ""} onClick={() => { updateConfig({ tone: "friendly" }); setTeachSaved(false); }}>Friendly</button>
                  <button className={page.config.tone === "formal" ? "active" : ""} onClick={() => { updateConfig({ tone: "formal" }); setTeachSaved(false); }}>Formal</button>
                </span>
              </div>
              <p style={{ marginTop: 14, marginBottom: 0 }}>
                <button className="btn btn-primary" onClick={saveTeach} disabled={saving}>{saving ? "Saving…" : "Save — teach my Agent"}</button>
                {teachSaved && done.teach && <span style={{ marginLeft: 10, color: "var(--ink-soft)", fontSize: 14 }}>{teachMsg}</span>}
              </p>
            </div>

            {/* Step 3 — Choose */}
            <div className="owner-card step-card">
              {stepHead(3, "choose", "Choose what it can do", "Nothing turns on by itself. You pick every job.")}
              <div>
                {CAPABILITIES.map((c) => (
                  <div className="cap-row" key={c.id}>
                    <div className="dash-row-main">
                      <div className="dash-row-title">{c.name}</div>
                      <div className="dash-row-sub">{c.blurb}</div>
                    </div>
                    <label className="owner-toggle">
                      <input type="checkbox" checked={Boolean(caps[c.id])} onChange={(e) => setCaps((s) => ({ ...s, [c.id]: e.target.checked }))} aria-label={c.name} />
                      {caps[c.id] ? "ON" : "OFF"}
                    </label>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: 14, marginBottom: 0 }}>
                <button className="btn btn-primary" onClick={saveChoices} disabled={saving}>{saving ? "Saving…" : "Save choices"}</button>
                <span style={{ marginLeft: 10, color: "var(--ink-soft)", fontSize: 14 }}>{chosenCaps.length} of {CAPABILITIES.length} jobs selected{saveMsg && done.choose ? ` · ${saveMsg}` : ""}</span>
              </p>
            </div>

            {/* Step 4 — Test */}
            <div className="owner-card step-card">
              {stepHead(4, "test", "Test your Agent", "Play buyer with your own products. This is exactly how your customers will feel it.")}
              <div className="chat-card" style={{ marginTop: 6 }}>
                <SandboxChat page={page} onInteract={() => mark("test")} />
              </div>
              {done.test && <p style={{ marginBottom: 0, marginTop: 10 }}>You have tested your Agent. You can keep testing any time.</p>}
            </div>

            {/* Step 5 — Go Live */}
            <div className="owner-card step-card">
              {stepHead(5, "live", "Go Live", "One tap when you are ready. Pause any time.")}
              <div className="owner-grid" style={{ gap: 12 }}>
                <div>
                  <h4 className="agent-list-title">Your Agent will</h4>
                  <ul className="agent-list">
                    {(chosenCaps.length ? chosenCaps : [CAPABILITIES[0]]).map((c) => <li key={c.id}>{c.name} — for {page.name}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="agent-list-title">It will never, without your approval</h4>
                  <ul className="agent-list">
                    <li>Publish a post</li>
                    <li>Send an email</li>
                    <li>Give a refund</li>
                    <li>Spend money on ads</li>
                  </ul>
                </div>
              </div>
              <p style={{ marginTop: 14, marginBottom: 0 }}>
                <button className="btn btn-primary" disabled={completed < 4} onClick={activate}>Activate my Agent</button>
                {completed < 4 && <span style={{ marginLeft: 10, color: "var(--ink-soft)", fontSize: 14 }}>Finish steps 1–4 first — {completed} of 4 done.</span>}
              </p>
            </div>
            {live && <p className="dash-foot">Connected to the platform API.</p>}
          </>
        )}
      </section>

      <nav className="owner-bottomnav" aria-label="Owner">
        {NAV.map((n) => (
          <Link key={n.id} href={n.href} className={n.id === "agent" ? "owner-nav-item active" : "owner-nav-item"} aria-current={n.id === "agent" ? "page" : undefined}>
            <span className="owner-nav-icon" aria-hidden="true">{n.icon}</span>
            <span className="owner-nav-label">{n.label}</span>
            {n.id === "agent" && <span className="nav-new-dot" aria-label="New" />}
          </Link>
        ))}
      </nav>
    </div>
  );
}
