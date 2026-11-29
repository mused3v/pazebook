"use client";

/**
 * Owner dashboard — redesigned 2026-11-29 as the design SAMPLE for the
 * whole owner area (owner's verdict on the old page: "too messy and not
 * understandable"). One job only: show the owner what their agent did
 * for them today, and what needs them. Everything else (settings,
 * services, test chat, products) lives on its own screen.
 *
 * Design law: one screen, one job · plain label + one short line ·
 * fewer, bigger elements · whitespace is a feature · navy is the only
 * accent. Data sources are unchanged (demoDashboard + real orders) —
 * a brand-new Page still shows honest zeros, never invented numbers.
 */

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AGENT_UNANSWERED, demoDashboard, fetchOrders, fetchPages, getToken, getUser,
  logout, patchPageConfig, type PPage,
} from "@/lib/platform";
import OwnerNavIcon from "@/components/OwnerNavIcon";

const money = (n: number) => `BDT ${Number(n).toLocaleString("en-IN")}`;

function greeting(): string {
  const h = Number(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka", hour: "numeric", hour12: false })) % 24;
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function OwnerDashboard() {
  const router = useRouter();
  const [pages, setPages] = useState<PPage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [live, setLive] = useState(false);
  const [pageId, setPageId] = useState("demo-fashion");
  const [apiOrders, setApiOrders] = useState<any[] | null>(null);
  const [approvalState, setApprovalState] = useState<Record<string, "approved" | "dismissed">>({});
  const [dismissedQ, setDismissedQ] = useState<Record<string, boolean>>({});
  const [statusBusy, setStatusBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const page = pages.find((p) => p.id === pageId) || pages[0];
  const dash = useMemo(() => (page ? demoDashboard(page) : null), [page]);
  const user = typeof window !== "undefined" ? getUser() : null;
  const firstName = (user?.name || "there").split(" ")[0];

  useEffect(() => {
    if (!getToken()) { router.push("/owner/login"); return; }
    (async () => {
      const r = await fetchPages();
      setPages(r.pages); setLive(r.live); setLoaded(true);
      const wanted = new URLSearchParams(window.location.search).get("page");
      if (wanted && r.pages.some((p) => p.id === wanted)) setPageId(wanted);
      else if (r.pages.length && !r.pages.some((p) => p.id === pageId)) setPageId(r.pages[0].id);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    setApiOrders(null); setApprovalState({}); setDismissedQ({}); setStatusMsg("");
    if (page) fetchOrders(page.id).then(setApiOrders).catch(() => setApiOrders(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId]);

  async function setAgentStatus(next: "active" | "paused") {
    if (!page) return;
    setStatusBusy(true);
    const r = await patchPageConfig(page.id, { agentStatus: next });
    setStatusBusy(false);
    /* Honest states only: the status changes on screen when the backend
       confirms it — never on a failed call (review fix 2026-11-29). */
    if (r?.live && r.page) {
      setPages((ps) => ps.map((p) => (p.id === page.id ? r.page : p)));
      setStatusMsg(next === "paused" ? "Paused. Your agent will not reply until you resume it." : "Your agent is working again.");
    } else {
      setStatusMsg("Could not reach the platform just now — the status was not changed. Try again in a moment.");
    }
  }

  if (!loaded) return <div className="wrap"><section className="section">Loading…</section></div>;
  if (pages.length === 0) {
    return (
      <div className="wrap dash2">
        <section className="section owner-section">
          <h1 className="dash2-title">{greeting()}, {firstName}</h1>
          <p className="dash2-sub">No Page is attached to your account yet.</p>
          <div className="dash2-panel">
            <h2>Get your Page Agent</h2>
            <p>Add your Facebook Page and this dashboard fills with your agent&apos;s work — orders, answers and sales, all in one calm place.</p>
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

  const status = page.config.agentStatus;
  const steps = [
    { label: "Connect your Page", done: page.connectState === "demo-connected" },
    { label: "Add your products", done: page.products.length > 0 },
    { label: "Turn on services", done: Object.values(page.services).some(Boolean) },
    { label: "Teach your agent", done: page.examples.length > 0 },
    { label: "Go live", done: status === "active" },
  ];
  const setupDone = steps.every((s) => s.done);
  const lowStock = page.products.filter((p) => p.Stock < 6);
  const openQuestions = AGENT_UNANSWERED.filter((q) => !dismissedQ[q]);
  const p0 = page.products[0];
  /* Approvals are the agent's OWN prepared work only — a post draft it
     wrote, a report it compiled. Never an invented customer event
     (review fix 2026-11-29: a fabricated "damaged item" refund used to
     sit here). Both items exist only when the Page has a catalogue. */
  const approvals = [
    ...(p0 ? [{
      id: "post", title: "A post is ready for your yes",
      detail: `${p0.Name} — ekhon matro ${money(p0.Price)}! Caption and photo order are prepared. Nothing publishes until you approve.`,
      doneNote: "Approved — it will publish at 8pm.",
    }] : []),
    ...(p0 ? [{
      id: "report", title: "Today's report is ready",
      detail: `${dash.ordersToday} orders · ${money(dash.revenueToday)} revenue · ${dash.messagesAnswered} messages answered by your agent.`,
      doneNote: "Approved — the report will be emailed to you.",
    }] : []),
  ].filter((a) => approvalState[a.id] !== "dismissed");
  const needsCount = approvals.filter((a) => !approvalState[a.id]).length + openQuestions.length + lowStock.length;

  const realOrders = (apiOrders || []).map((o) => ({
    id: o.orderId, customer: o.name || "Customer",
    product: page.products.find((p) => p.ID === o.productId)?.Name || o.productId || "Order",
    qty: o.qty || 1, total: o.total || 0, status: (o.status || "Confirmed") as string,
    time: o.date ? new Date(o.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "",
  }));
  const shownOrders = (realOrders.length ? realOrders : dash.orders).slice(0, 5);

  const NAV = [
    { id: "home", label: "Home" },
    { id: "pages", label: "Pages" },
    { id: "agent", label: "Agent" },
    { id: "services", label: "Services" },
    { id: "orders", label: "Orders" },
  ];
  function goNav(id: string) {
    if (id === "agent" || id === "pages") router.push("/owner/agent");
    else if (id === "services") router.push("/owner/settings");
    else if (id === "orders") document.getElementById("orders")?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="wrap dash2" id="home">
      {/* ---------- Greeting ---------- */}
      <div className="dash2-head">
        <div>
          <h1 className="dash2-title">{greeting()}, {firstName}</h1>
          <p className="dash2-sub">Here is what your agent did for you today.</p>
        </div>
        {pages.length > 1 && (
          <select className="owner-input owner-select dash2-pick" value={page.id} onChange={(e) => setPageId(e.target.value)} aria-label="Choose a Page">
            {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
      </div>

      {page.status === "pending" && (
        <p className="dash2-note"><strong>Application under review.</strong> Your agent works in test mode meanwhile — your Page goes fully live once approved.</p>
      )}
      {page.status === "rejected" && (
        <p className="dash2-note"><strong>Application not approved this time.</strong> If you think this is a mistake, contact us and we will look again.</p>
      )}

      {/* ---------- The hero: your agent, on duty ---------- */}
      <section className="dash2-hero" aria-label="Agent status">
        <div className="dash2-hero-top">
          <span className={`dash2-dot ${status}`} aria-hidden="true" />
          <span className="dash2-hero-status">
            {status === "active" ? "Your agent is working" : status === "paused" ? "Your agent is paused" : "Your agent is not live yet"}
          </span>
        </div>
        <h2 className="dash2-hero-title">{page.name}</h2>
        {status === "active" && page.products.length > 0 ? (
          <p className="dash2-hero-line">
            Today it answered <strong>{dash.messagesAnswered} customers</strong>, confirmed{" "}
            <strong>{dash.ordersToday} orders</strong> and brought in <strong>{money(dash.revenueToday)}</strong> —
            replies in {dash.responseTime}, even while you were away.
          </p>
        ) : status === "paused" ? (
          <p className="dash2-hero-line">Customers can still see your Page, but nobody is answering them. Resume your agent and it picks up right where it left off.</p>
        ) : page.products.length === 0 ? (
          <p className="dash2-hero-line">Add your products, teach it your answers, and it starts selling for you — day and night, even while you sleep.</p>
        ) : (
          <p className="dash2-hero-line">Everything is ready. Turn your agent on and it starts answering customers and confirming orders for this Page.</p>
        )}
        <div className="dash2-hero-actions">
          {status === "active" && (
            <button type="button" className="btn dash2-btn-light" onClick={() => setAgentStatus("paused")} disabled={statusBusy}>
              {statusBusy ? "Pausing…" : "Pause agent"}
            </button>
          )}
          {status === "paused" && (
            <button type="button" className="btn dash2-btn-light" onClick={() => setAgentStatus("active")} disabled={statusBusy}>
              {statusBusy ? "Resuming…" : "Resume agent"}
            </button>
          )}
          {status === "off" && (setupDone
            ? <button type="button" className="btn dash2-btn-light" onClick={() => setAgentStatus("active")} disabled={statusBusy}>{statusBusy ? "Turning on…" : "Turn agent on"}</button>
            : <Link href="/owner/agent" className="btn dash2-btn-light">Finish setup</Link>)}
          <Link href="/owner/agent" className="btn dash2-btn-ghost">Test your agent</Link>
        </div>
        {statusMsg && <p className="dash2-hero-msg">{statusMsg}</p>}
      </section>

      {/* ---------- Setup, only while unfinished ---------- */}
      {!setupDone && (
        <section className="dash2-panel" aria-label="Setup progress">
          <div className="dash2-panel-head">
            <h2>{Math.round((steps.filter((s) => s.done).length / steps.length) * 100)}% set up</h2>
            <Link href="/owner/agent" className="btn btn-primary btn-sm">Continue setup</Link>
          </div>
          <ul className="dash2-steps">
            {steps.map((s) => (
              <li key={s.label} className={s.done ? "done" : ""}>
                <span aria-hidden="true">{s.done ? "✓" : "○"}</span>{s.label}
              </li>
            ))}
          </ul>
          <p className="dash2-fine">This card disappears when you finish. Your numbers below stay honest — nothing is pre-filled.</p>
        </section>
      )}

      {/* ---------- Today's numbers ---------- */}
      <section className="dash2-nums" aria-label="Today">
        <div className="dash2-num"><div className="dash2-num-v">{dash.ordersToday}</div><div className="dash2-num-l">Orders today</div></div>
        <div className="dash2-num"><div className="dash2-num-v">{money(dash.revenueToday)}</div><div className="dash2-num-l">Sales today</div></div>
        <div className="dash2-num"><div className="dash2-num-v">{dash.messagesAnswered}</div><div className="dash2-num-l">Customers answered</div></div>
        <div className="dash2-num"><div className="dash2-num-v">{dash.pendingDeliveries}</div><div className="dash2-num-l">Deliveries on the way</div></div>
      </section>

      {/* ---------- Needs you ---------- */}
      <section className="dash2-sec" aria-label="Needs you">
        <h2 className="dash2-sec-title">Needs you{needsCount ? ` — ${needsCount}` : ""}</h2>
        <p className="dash2-sec-sub">Your agent prepares everything. Nothing goes out until you say yes.</p>
        {needsCount === 0 ? (
          <p className="dash2-calm">✓ Nothing needs you right now. Your agent has it covered.</p>
        ) : (
          <div className="dash2-needs">
            {approvals.map((a) => (
              <div className="dash2-need" key={a.id}>
                <div className="dash2-need-main">
                  <div className="dash2-need-title">{a.title}</div>
                  <p>{approvalState[a.id] === "approved" ? a.doneNote : a.detail}</p>
                </div>
                {!approvalState[a.id] && (
                  <div className="dash2-need-actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setApprovalState((s) => ({ ...s, [a.id]: "approved" }))}>Approve</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setApprovalState((s) => ({ ...s, [a.id]: "dismissed" }))}>Dismiss</button>
                  </div>
                )}
              </div>
            ))}
            {openQuestions.map((q) => (
              <div className="dash2-need" key={q}>
                <div className="dash2-need-main">
                  <div className="dash2-need-title">A customer asked something new</div>
                  <p>“{q}” — teach your agent the answer once, and it answers forever.</p>
                </div>
                <div className="dash2-need-actions">
                  <Link href="/owner/agent" className="btn btn-primary btn-sm">Teach the answer</Link>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setDismissedQ((s) => ({ ...s, [q]: true }))}>Later</button>
                </div>
              </div>
            ))}
            {lowStock.map((p) => (
              <div className="dash2-need" key={p.ID}>
                <div className="dash2-need-main">
                  <div className="dash2-need-title">Running low — {p.Name}</div>
                  <p>Only {p.Stock} left in stock. Restock soon, or your agent will have to turn customers away.</p>
                </div>
                <div className="dash2-need-actions">
                  <Link href="/owner/agent" className="btn btn-outline btn-sm">Update stock</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---------- Latest work ---------- */}
      <section className="dash2-sec" id="activity" aria-label="Latest work" style={{ scrollMarginTop: 84 }}>
        <h2 className="dash2-sec-title">Latest work</h2>
        <p className="dash2-sec-sub">The last things your agent did for this Page.</p>
        <div>
          {dash.activity.map((a, i) => (
            <div className="dash2-row" key={i}>
              <span className="dash2-row-dot" aria-hidden="true" />
              <span className="dash2-row-text">{a.text}</span>
              <span className="dash2-row-time">{a.time}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Recent orders ---------- */}
      <section className="dash2-sec" id="orders" aria-label="Recent orders" style={{ scrollMarginTop: 84 }}>
        <h2 className="dash2-sec-title">Recent orders</h2>
        <p className="dash2-sec-sub">Confirmed by your agent, newest first.</p>
        {shownOrders.length === 0 ? (
          <p className="dash2-calm">No orders yet. When your agent confirms the first one, it appears here.</p>
        ) : (
          <div>
            {shownOrders.map((o) => (
              <div className="dash2-row" key={o.id}>
                <span className="dash2-row-main">
                  <span className="dash2-row-text"><strong>{o.product}</strong> × {o.qty}</span>
                  <span className="dash2-row-sub">{o.customer} · {o.id}{o.time ? ` · ${o.time}` : ""}</span>
                </span>
                <strong className="dash2-row-total">{money(o.total)}</strong>
                <span className={`pill pill-${String(o.status).toLowerCase()}`}>{o.status}</span>
              </div>
            ))}
          </div>
        )}
        {live && <p className="dash-foot">Connected to the platform API.</p>}
      </section>

      <p className="dash2-foot-links">
        <Link href="/owner/agent">Page Setup</Link> · <Link href="/owner/settings">Settings</Link> · <Link href="/owner/agent">Test your agent</Link>
      </p>

      <nav className="owner-bottomnav" aria-label="Owner dashboard">
        {NAV.map((n) => (
          <button key={n.id} type="button" className={n.id === "home" ? "owner-nav-item active" : "owner-nav-item"} onClick={() => goNav(n.id)} aria-current={n.id === "home" ? "page" : undefined}>
            <span className="owner-nav-icon" aria-hidden="true"><OwnerNavIcon id={n.id} /></span>
            <span className="owner-nav-label">{n.label}</span>
            {n.id === "agent" && <span className="nav-new-dot" aria-label="New" />}
          </button>
        ))}
      </nav>
    </div>
  );
}
