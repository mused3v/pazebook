"use client";

import { useState } from "react";
import Link from "next/link";
import { DEMO_PAGES, demoDashboard } from "@/lib/platform";
import { taka } from "@/lib/data";

type ApprovalStatus = "waiting" | "approved" | "dismissed";
interface Approval { id: string; title: string; detail: string; doneNote: string }

/**
 * The monitored-workflow preview for the landing page: live activity,
 * an approval queue and the order pipeline for the platform's sample
 * shop, with a working Pause control. Same data source as the owner
 * dashboard (demoDashboard), so the numbers agree with /owner.
 */
export default function MonitoringPanel() {
  const shop = DEMO_PAGES[0];
  const dash = demoDashboard(shop);
  const [paused, setPaused] = useState(false);
  const first = shop.products[0];
  const refundOrder = dash.orders[3];
  const initial: Approval[] = [
    {
      id: "post",
      title: "Post draft waiting",
      detail: `${first.Name} — now ${taka(first.Price)}. Caption and photo order prepared by your agent.`,
      doneNote: "Approved — will publish at 8pm.",
    },
    {
      id: "refund",
      title: "Refund prepared",
      detail: `Order ${refundOrder.id} (${refundOrder.product}) — customer reported a damaged item. A refund of ${taka(refundOrder.total)} waits for your yes.`,
      doneNote: "Approved — refund will be processed today.",
    },
  ];
  const [status, setStatus] = useState<Record<string, ApprovalStatus>>({});
  const pipeline = (["Pending", "Confirmed", "Shipped", "Delivered"] as const).map((s) => ({
    label: s === "Pending" ? "New" : s,
    count: dash.orders.filter((o) => o.status === s).length,
    total: dash.orders.filter((o) => o.status === s).reduce((a, o) => a + o.total, 0),
  }));

  return (
    <div className={`monitor-panel${paused ? " monitor-paused" : ""}`}>
      <div className="monitor-head">
        <div>
          <span className="monitor-live-dot" aria-hidden="true" />
          <strong>{paused ? "Paused" : "Live"} — {shop.name}</strong>
          <span className="monitor-head-sub">Watched by the owner, right now</span>
        </div>
        <button
          type="button"
          className={paused ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"}
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
        >
          {paused ? "Resume agent" : "Pause agent"}
        </button>
      </div>

      {paused && (
        <p className="monitor-paused-note">
          Agent paused — it will not reply, take orders or send updates until you resume it.
        </p>
      )}

      <div className="monitor-grid">
        <div>
          <h3 className="monitor-col-title">Live activity</h3>
          {dash.activity.map((a, i) => (
            <div className="dash-row" key={i}>
              <div className="dash-row-main">
                <div className="dash-row-title" style={{ fontWeight: 500 }}>{a.text}</div>
                <div className="dash-row-sub">{a.time}</div>
              </div>
            </div>
          ))}
          <p className="monitor-more">
            <Link href="/owner">Open the full activity history →</Link>
          </p>
        </div>

        <div>
          <h3 className="monitor-col-title">Approval queue</h3>
          {initial.map((a) => {
            const st = status[a.id] || "waiting";
            return (
              <div className="approval-row" key={a.id}>
                <div className="dash-row-title">{a.title}</div>
                <p className="approval-detail">{a.detail}</p>
                {st === "waiting" ? (
                  <div className="approval-actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setStatus((s) => ({ ...s, [a.id]: "approved" }))}>Approve</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus((s) => ({ ...s, [a.id]: "dismissed" }))}>Dismiss</button>
                  </div>
                ) : (
                  <p className="approval-done">{st === "approved" ? a.doneNote : "Dismissed — your agent will not send this."}</p>
                )}
              </div>
            );
          })}

          <h3 className="monitor-col-title" style={{ marginTop: 18 }}>Order pipeline</h3>
          <div className="pipeline">
            {pipeline.map((p) => (
              <div className="pipeline-step" key={p.label}>
                <span className="pipeline-count">{p.count}</span>
                <span className="pipeline-label">{p.label}</span>
                <span className="pipeline-total">{taka(p.total)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
