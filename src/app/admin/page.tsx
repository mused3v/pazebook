"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  decideApplication, fetchAdminApplications, fetchAdminOverview, fetchAdminPage,
  fetchAdminPages, getUser, logout, verifyPageAdmin,
  type AdminApplication, type AdminOverview, type AdminPageRow,
} from "@/lib/platform";

const money = (n: number) => `BDT ${Number(n).toLocaleString("en-IN")}`;

/**
 * ADMIN DASHBOARD — visible only to the platform admin.
 * The route itself leaks nothing: every number below comes from the
 * admin-only API (owners get 403), and non-admin sessions are redirected
 * before anything renders.
 */
export default function AdminDashboard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [pages, setPages] = useState<AdminPageRow[]>([]);
  const [apps, setApps] = useState<AdminApplication[]>([]);
  const [live, setLive] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [detail, setDetail] = useState<any | null>(null);
  const [decided, setDecided] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string>("");

  async function refresh() {
    const [ov, pg, ap] = await Promise.all([fetchAdminOverview(), fetchAdminPages(), fetchAdminApplications()]);
    setOverview(ov.overview); setLive(ov.live);
    setPages(pg.pages); setApps(ap.applications);
  }

  useEffect(() => {
    const user = getUser();
    if (!user) { router.push("/owner/login"); return; }
    if (user.role !== "admin") { router.push("/owner"); return; }
    setReady(true);
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function toggleDetail(id: string) {
    if (expanded === id) { setExpanded(null); setDetail(null); return; }
    setExpanded(id); setDetail(null);
    const d = await fetchAdminPage(id);
    setDetail(d);
  }

  async function decide(app: AdminApplication, decision: "approve" | "reject") {
    setBusyId(app.id);
    const r = await decideApplication(app.id, decision);
    setBusyId("");
    if (r.ok) {
      setDecided((s) => ({ ...s, [app.id]: decision === "approve" ? "Approved — the Page is now active." : "Rejected — the owner sees the note in their dashboard." }));
      refresh();
    } else {
      setDecided((s) => ({ ...s, [app.id]: r.error || "Could not save — the backend is unreachable." }));
    }
  }

  async function markVerified(app: AdminApplication) {
    setBusyId(app.id);
    const ok = await verifyPageAdmin(app.pageId);
    setBusyId("");
    /* No decided-note here: the card must keep its buttons so Approve can
       follow immediately; refresh() re-renders it in the verified state. */
    if (ok) refresh();
    else setDecided((s) => ({ ...s, [app.id]: "Could not save the verification — try again." }));
  }

  function doLogout() { logout(); router.push("/owner/login"); }

  if (!ready || !overview) return <div className="wrap"><section className="section">Loading…</section></div>;
  const t = overview.totals;
  const pending = apps.filter((a) => a.status === "pending");
  const statusPill = (s: string) => (s === "active" || s === "approved" ? "pill pill-confirmed" : s === "pending" ? "pill pill-pending" : "pill pill-shipped");

  return (
    <div className="wrap owner-shell">
      <section className="section owner-section">
        <div className="page-head-x">
          <h1>Admin — Pazebook Control</h1>
          <p>Every owner, every Page, every application — the whole platform at a glance.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <Link href="/owner" className="btn btn-outline btn-sm">View as owner</Link>
          <button type="button" className="btn btn-outline btn-sm" onClick={doLogout}>Log out</button>
          {!live && <span style={{ fontSize: 13, color: "var(--ink-faint)", alignSelf: "center" }}>Local review mode — the platform API is unreachable, showing sample data.</span>}
        </div>

        <div className="stat-grid">
          <div className="stat-card"><div className="stat-label">Total owners</div><div className="stat-value">{t.owners}</div><div className="stat-sub">registered page owners</div></div>
          <div className="stat-card"><div className="stat-label">Pages</div><div className="stat-value">{t.pages}</div><div className="stat-sub">across all owners</div></div>
          <div className="stat-card"><div className="stat-label">Pending applications</div><div className="stat-value">{t.pendingApplications}</div><div className="stat-sub">waiting for your review</div></div>
          <div className="stat-card"><div className="stat-label">Orders today</div><div className="stat-value">{t.ordersToday}</div><div className="stat-sub">all Pages combined</div></div>
          <div className="stat-card"><div className="stat-label">Revenue today</div><div className="stat-value">{money(t.revenueToday)}</div><div className="stat-sub">all Pages combined</div></div>
          <div className="stat-card"><div className="stat-label">Messages answered</div><div className="stat-value">{t.messagesAnswered}</div><div className="stat-sub">by all agents today</div></div>
        </div>

        {/* ---------------- Applications ---------------- */}
        <h2 className="section-title" style={{ marginTop: 26 }}>Applications{pending.length ? ` — ${pending.length} pending` : ""}</h2>
        <div className="owner-card">
          {apps.length === 0 && <p style={{ margin: 0 }}>No applications yet. New owners apply from “Get AI Agentic Workflow”.</p>}
          {apps.map((a) => (
            <div className="approval-row" key={a.id}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div className="dash-row-title">{a.pageName} <span style={{ color: "var(--ink-faint)", fontWeight: 500 }}>· {a.category}</span></div>
                <span className={statusPill(a.status)}>{a.status}</span>
              </div>
              <p className="approval-detail">
                {a.ownerName} · {a.email} · {a.phone}<br />
                Page: <a href={a.pageUrl.startsWith("http") ? a.pageUrl : `https://${a.pageUrl}`} target="_blank" rel="noreferrer">{a.pageUrl}</a>
                {a.services.length ? <><br />Wants: {a.services.join(", ")}</> : null}
                {a.note ? <><br />Note: “{a.note}”</> : null}
                <br /><span style={{ color: "var(--ink-faint)" }}>Applied {new Date(a.createdAt).toLocaleString()}</span>
              </p>
              {(() => {
                const pg = pages.find((x) => x.id === a.pageId);
                if (!pg) return null;
                return pg.verified ? (
                  <p className="approval-detail" style={{ color: "var(--brand)", fontWeight: 600 }}>Ownership: ✓ verified — the code was found in the Page About.</p>
                ) : (
                  <p className="approval-detail">
                    Ownership: <strong>not verified</strong>. Ask the applicant to paste this code into the Page&apos;s About on Facebook: <strong>{pg.verifyCode}</strong>. Open the Page, check the code is really there, then mark verified. Approval stays locked until then.
                  </p>
                );
              })()}
              {decided[a.id] ? (
                <p className="approval-done">{decided[a.id]}</p>
              ) : a.status === "pending" ? (
                <div className="approval-actions">
                  {!pages.find((x) => x.id === a.pageId)?.verified && (
                    <button type="button" className="btn btn-primary btn-sm" disabled={busyId === a.id} onClick={() => markVerified(a)}>Mark verified</button>
                  )}
                  <button type="button" className="btn btn-primary btn-sm" disabled={busyId === a.id || !pages.find((x) => x.id === a.pageId)?.verified} title={!pages.find((x) => x.id === a.pageId)?.verified ? "Ownership must be verified first" : undefined} onClick={() => decide(a, "approve")}>Approve</button>
                  <button type="button" className="btn btn-outline btn-sm" disabled={busyId === a.id} onClick={() => decide(a, "reject")}>Reject</button>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* ---------------- All pages ---------------- */}
        <h2 className="section-title" style={{ marginTop: 26 }}>All Pages</h2>
        <div className="owner-card">
          {pages.map((p) => (
            <div key={p.id}>
              <div className="dash-row" style={{ cursor: "pointer" }} onClick={() => toggleDetail(p.id)} role="button" aria-expanded={expanded === p.id}>
                <span className="avatar-sm" aria-hidden="true">{p.name.charAt(0)}</span>
                <div className="dash-row-main">
                  <div className="dash-row-title">{p.name}{p.sample ? " · sample" : ""}</div>
                  <div className="dash-row-sub">{p.ownerName} · {p.ownerEmail} · Agent: {p.agentStatus} · {p.ordersToday} orders · {money(p.revenueToday)} · {p.messagesAnswered} msgs</div>
                </div>
                <span className={statusPill(p.status)}>{p.status}</span>
              </div>
              {expanded === p.id && (
                <div className="admin-detail">
                  {!detail || detail.page?.id !== p.id ? <p>Loading detail…</p> : (
                    <>
                      <p>
                        <strong>Owner:</strong> {detail.owner ? `${detail.owner.name} · ${detail.owner.email}${detail.owner.phone ? ` · ${detail.owner.phone}` : ""}` : "—"}<br />
                        <strong>Connection:</strong> {detail.page.connectState} · <strong>Products:</strong> {detail.page.products.length} · <strong>Hours:</strong> {detail.page.config.hours}<br />
                        <strong>Agent:</strong> status {detail.page.config.agentStatus} · tone {detail.page.config.tone} · welcome “{detail.page.config.welcome}”<br />
                        <strong>Delivery:</strong> inside {money(detail.page.config.deliveryInside)} · outside {money(detail.page.config.deliveryOutside)}
                        {detail.application ? <><br /><strong>Application:</strong> {detail.application.status} · {detail.application.category} · wants {detail.application.services.join(", ") || "—"}</> : null}
                      </p>
                      <h4>Today</h4>
                      <p>{detail.stats.ordersToday} orders · {money(detail.stats.revenueToday)} revenue · {detail.stats.messagesAnswered} messages answered · response {detail.stats.responseTime}</p>
                      <h4>Recent orders</h4>
                      {detail.orders.length === 0 ? <p>No orders yet.</p> : detail.orders.slice(0, 5).map((o: any) => (
                        <div className="dash-row" key={o.id}>
                          <div className="dash-row-main"><div className="dash-row-title">{o.product} × {o.qty}</div><div className="dash-row-sub">{o.customer} · {o.id} · {o.time}</div></div>
                          <strong>{money(o.total)}</strong><span className={`pill pill-${String(o.status).toLowerCase()}`}>{o.status}</span>
                        </div>
                      ))}
                      <h4>Activity</h4>
                      {detail.activity.map((a: any, i: number) => (
                        <div className="dash-row" key={i}><div className="dash-row-main"><div className="dash-row-title" style={{ fontWeight: 500 }}>{a.text}</div><div className="dash-row-sub">{a.time}</div></div></div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ---------------- Cross-page activity ---------------- */}
        <h2 className="section-title" style={{ marginTop: 26 }}>Recent activity — all Pages</h2>
        <div className="owner-card">
          {overview.activity.map((a, i) => (
            <div className="dash-row" key={i}>
              <div className="dash-row-main">
                <div className="dash-row-title" style={{ fontWeight: 500 }}>{a.text}</div>
                <div className="dash-row-sub">{a.pageName} · {a.time}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="dash-foot">Admin only — owners never see this page or its data.</p>
      </section>
    </div>
  );
}
