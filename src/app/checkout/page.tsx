"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import EscrowStepper from "@/components/EscrowStepper";
import { ShieldIcon, TrustBadge } from "@/components/TrustBadge";
import { delivered, pageBySlug, productById, taka } from "@/lib/data";

function CheckoutInner() {
  const sp = useSearchParams();
  const product = productById(sp.get("product") ?? "") ?? productById("earbuds-soundpods")!;
  const page = pageBySlug(product.pageSlug)!;
  const total = delivered(product);
  const [method, setMethod] = useState<"protected" | "cod">("protected");
  const [stage, setStage] = useState<"form" | "held">("form");

  if (stage === "held") {
    return (
      <div className="wrap" style={{ paddingTop: 28, maxWidth: 860 }}>
        <h1 style={{ fontSize: 24 }}>Payment held ✓</h1>
        <div className="held-banner">
          <ShieldIcon size={20} />
          <span>
            Your {taka(total)} is held safely by Pazebook — the seller has <u>not</u> been paid yet.
          </span>
        </div>
        <div className="panel" style={{ marginTop: 18 }}>
          <EscrowStepper current={1} />
          <p style={{ color: "var(--ink-soft)" }}>
            <strong>{page.name}</strong> has been told “payment secured — ship now” and will dispatch within 24
            hours. You will get tracking by SMS. When the parcel arrives, open it, check it, then confirm on
            your order page — that is what releases the money.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/order" className="btn btn-primary">Track this order</Link>
            <Link href="/search" className="btn btn-outline">Continue shopping</Link>
          </div>
          <p style={{ fontSize: 13.5, color: "var(--ink-faint)" }}>Demo checkout — no real payment was taken.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap" style={{ paddingTop: 24 }}>
      <h1 style={{ fontSize: 24 }}>Checkout</h1>
      <div className="checkout-grid">
        <div>
          <section className="panel" style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 17 }}>Delivery details</h2>
            <div className="field">
              <label htmlFor="phone">Mobile number (+880)</label>
              <input id="phone" placeholder="01XXXXXXXXX" inputMode="tel" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <div className="field"><label>Division</label><select defaultValue="Dhaka"><option>Dhaka</option><option>Chattogram</option><option>Sylhet</option><option>Khulna</option><option>Rangpur</option></select></div>
              <div className="field"><label>District</label><select defaultValue="Dhaka"><option>Dhaka</option><option>Gazipur</option><option>Chattogram</option><option>Sylhet</option></select></div>
              <div className="field"><label>Upazila / Area</label><input placeholder="e.g. Mirpur 10" /></div>
            </div>
            <div className="field">
              <label htmlFor="addr">Full address</label>
              <input id="addr" placeholder="House, road, landmark" />
            </div>
          </section>

          <section className="panel">
            <h2 style={{ fontSize: 17 }}>Payment method</h2>

            <label className={`pay-option ${method === "protected" ? "selected" : ""}`}>
              <input type="radio" name="pay" checked={method === "protected"} onChange={() => setMethod("protected")} />
              <span>
                <strong style={{ color: "var(--trust)", display: "flex", gap: 6, alignItems: "center" }}>
                  <ShieldIcon /> Protected Payment — recommended · free
                </strong>
                <span style={{ fontSize: 14.5, color: "var(--ink-soft)" }}>
                  Pay by bKash / Nagad / card. Pazebook holds your {taka(total)} safely. The seller is paid only
                  after you confirm you&apos;ve received your order — or automatically when the protection window
                  ends. Covered up to ৳10,000 on Free; Premium raises cover to ৳100,000.
                </span>
              </span>
            </label>

            <label className={`pay-option ${method === "cod" ? "selected-cod" : ""}`}>
              <input type="radio" name="pay" checked={method === "cod"} onChange={() => setMethod("cod")} />
              <span>
                <strong>Cash on Delivery</strong>
                <br />
                <span style={{ fontSize: 14.5, color: "var(--ink-soft)" }}>
                  Pay the seller directly when the parcel arrives. <strong>Not covered by Protected Payment.</strong>
                </span>
              </span>
            </label>

            <button className="btn btn-trust" style={{ width: "100%", marginTop: 6 }} onClick={() => setStage("held")}>
              {method === "protected" ? `Pay ${taka(total)} with Protected Payment` : "Place COD order"}
            </button>
            <p style={{ fontSize: 13, color: "var(--ink-faint)", textAlign: "center" }}>
              Demo checkout — pressing the button simulates payment. No money moves.
            </p>
          </section>
        </div>

        <aside className="panel" style={{ padding: "6px 18px" }}>
          <h2 style={{ fontSize: 16 }}>Order summary</h2>
          <p style={{ fontWeight: 600, margin: "4px 0" }}>{product.title}</p>
          <p style={{ margin: "0 0 6px", fontSize: 14.5, color: "var(--ink-soft)" }}>
            Sold by <Link href={`/page/${page.slug}`}>{page.name}</Link>{" "}
            <TrustBadge tier={page.tier} score={page.trustScore} />
          </p>
          <div className="kv"><span>Product price</span><strong>{taka(product.price)}</strong></div>
          <div className="kv"><span>Delivery</span><strong>{taka(product.deliveryCharge)}</strong></div>
          <div className="kv"><span>Protected Payment</span><strong className="free-note">FREE</strong></div>
          <div className="kv"><span><strong>Total</strong></span><strong style={{ fontSize: 18 }}>{taka(total)}</strong></div>
          <p style={{ fontSize: 13.5, color: "var(--ink-faint)" }}>
            This total is final — no new fees appear after this screen. Delivery in {product.deliveryDays}.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="wrap" style={{ padding: 32 }}>Loading checkout…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
