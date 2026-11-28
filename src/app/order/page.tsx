"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import EscrowStepper from "@/components/EscrowStepper";
import { ShieldIcon, TrustBadge } from "@/components/TrustBadge";
import { delivered, pageBySlug, productById, taka } from "@/lib/data";

type OrderState = "delivered" | "released" | "disputed";

export default function OrderPage() {
  const product = productById("earbuds-soundpods")!;
  const page = pageBySlug(product.pageSlug)!;
  const total = delivered(product);
  const [state, setState] = useState<OrderState>("delivered");
  const [reason, setReason] = useState("Wrong item received");

  // Demo auto-release deadline: 2 days 14 hours from first render.
  const deadline = useMemo(() => Date.now() + (2 * 24 * 3600 + 14 * 3600) * 1000, []);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const remain = Math.max(0, deadline - now);
  const d = Math.floor(remain / 86400000);
  const h = Math.floor((remain % 86400000) / 3600000);
  const m = Math.floor((remain % 3600000) / 60000);

  return (
    <div className="wrap" style={{ paddingTop: 24, maxWidth: 900 }}>
      <h1 style={{ fontSize: 24 }}>Order #PB-2026-1184</h1>
      <p style={{ color: "var(--ink-soft)", marginTop: 0 }}>
        {product.title} · Sold by <Link href={`/page/${page.slug}`}>{page.name}</Link>{" "}
        <TrustBadge tier={page.tier} score={page.trustScore} />
      </p>

      {state === "released" ? (
        <div className="held-banner">
          <ShieldIcon size={20} />
          <span>Payment released to {page.name}. Thank you — this order is complete, and it now counts toward your Trusted-Customer record.</span>
        </div>
      ) : state === "disputed" ? (
        <div className="dispute-box">
          <strong style={{ color: "var(--danger)" }}>Dispute opened — your {taka(total)} stays held.</strong>
          <p style={{ margin: "6px 0 0", color: "var(--ink-soft)" }}>
            Reason: {reason}. The seller has 48 hours to respond; Pazebook decides within 3 days on Free, or
            within 24 hours with Premium priority handling. Nothing is released while a dispute is open.
          </p>
        </div>
      ) : (
        <div className="held-banner">
          <ShieldIcon size={20} />
          <span>Your {taka(total)} is held safely by Pazebook. The seller has not been paid yet.</span>
        </div>
      )}

      <div className="panel" style={{ marginTop: 18 }}>
        <EscrowStepper current={state === "released" ? 4 : 3} done={state === "released"} />
        <p style={{ color: "var(--ink-soft)" }}>
          Status: <strong>Delivered</strong> — courier confirmed delivery today at 11:42 AM. Please open the
          parcel and check the product before confirming.
        </p>

        {state === "delivered" && (
          <>
            <p>
              <span className="countdown-chip">⏳ Auto-release in {d}d {h}h {m}m</span>{" "}
              <span style={{ fontSize: 14, color: "var(--ink-soft)" }}>
                If you don&apos;t act, the seller is paid automatically when this countdown ends.
              </span>
            </p>
            <div className="action-row" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
              <button className="btn btn-trust" onClick={() => setState("released")}>
                I received it — release payment to seller
              </button>
              <button className="btn btn-danger-outline" onClick={() => setState("disputed")}>
                Problem with this order?
              </button>
            </div>
            <div className="field" style={{ maxWidth: 340, marginTop: 14 }}>
              <label htmlFor="reason">If there is a problem, tell us why (used by the dispute button)</label>
              <select id="reason" value={reason} onChange={(e) => setReason(e.target.value)}>
                <option>Wrong item received</option>
                <option>Item damaged or broken</option>
                <option>Item looks fake / not as described</option>
                <option>Parcel was empty or incomplete</option>
              </select>
            </div>
            <p style={{ fontSize: 13.5, color: "var(--ink-faint)" }}>
              Filing a dispute is free, and your money stays held until Pazebook decides.
            </p>
          </>
        )}

        {state === "disputed" && (
          <p style={{ marginTop: 12 }}>
            <button className="btn btn-outline" onClick={() => setState("delivered")}>Withdraw dispute (demo)</button>
          </p>
        )}
      </div>

      <div className="panel" style={{ marginTop: 16, padding: "6px 18px" }}>
        <div className="kv"><span>Product</span><strong>{taka(product.price)}</strong></div>
        <div className="kv"><span>Delivery</span><strong>{taka(product.deliveryCharge)}</strong></div>
        <div className="kv"><span>Paid via bKash (Protected Payment)</span><strong>{taka(total)} — held</strong></div>
      </div>

      <p style={{ fontSize: 13.5, color: "var(--ink-faint)", marginTop: 14 }}>
        Demo order page — states change locally in your browser; no real order exists.
      </p>
    </div>
  );
}
