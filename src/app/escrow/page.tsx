import Link from "next/link";
import EscrowStepper from "@/components/EscrowStepper";
import { ShieldIcon } from "@/components/TrustBadge";

export const metadata = { title: "Escrow · Buy Safe — Pazebook Protected Payment" };

export default function EscrowPage() {
  return (
    <div className="wrap" style={{ paddingTop: 24, maxWidth: 960 }}>
      <div className="escrow-band">
        <p style={{ margin: "0 0 4px", fontWeight: 700, color: "var(--gold)", letterSpacing: "0.04em", fontSize: 13 }}>
          SIGNATURE FEATURE · ESCROW
        </p>
        <h1 style={{ fontSize: 27 }}>Buy Safe: Pazebook Protected Payment</h1>
        <p style={{ color: "var(--ink-soft)", maxWidth: 720, marginTop: 0 }}>
          “Escrow” is the technical word. In plain words: <strong>you pay Pazebook, Pazebook holds the money,
          and the seller is paid only after you confirm you received your order.</strong> It is the protection
          of Cash on Delivery — without COD&apos;s fake orders, refused parcels and cash risk. And it is{" "}
          <span className="free-note">free on every eligible order</span>.
        </p>
        <EscrowStepper current={2} />
      </div>

      <section className="section">
        <h2 className="section-title">Two lanes, one promise</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="trust-grid">
          <div className="panel">
            <h3 style={{ marginTop: 0 }}>Lane A — Delivery-charge escrow + COD</h3>
            <p style={{ color: "var(--ink-soft)", margin: 0 }}>
              Only the small delivery advance (typically ৳100–200) is paid through Pazebook and held; the rest
              stays Cash on Delivery. Your worst case is protected, the seller gets a real commitment signal
              instead of a personal-bKash advance request, and nobody has to change their COD habit on day one.
            </p>
          </div>
          <div className="panel">
            <h3 style={{ marginTop: 0 }}>Lane B — Full Protected Payment</h3>
            <p style={{ color: "var(--ink-soft)", margin: 0 }}>
              For Verified Pages, the full order value is held and released on your confirmation — or
              automatically when the protection window ends. Disputes freeze the money; it is never
              released-then-clawed-back. Trusted sellers earn faster release.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">The rules that keep it honest</h2>
        <div className="panel">
          <div className="kv"><span>Who holds the money?</span><strong>A licensed payment partner — never the seller, never in a personal wallet</strong></div>
          <div className="kv"><span>When is the seller paid?</span><strong>When you confirm receipt, or when the countdown ends</strong></div>
          <div className="kv"><span>What if something is wrong?</span><strong>Open a dispute from the order page — money stays held until Pazebook decides</strong></div>
          <div className="kv"><span>What does protection cost?</span><strong className="free-note">Nothing. Safety is never sold.</strong></div>
          <div className="kv"><span>What does Premium add?</span><strong>Higher cover cap, faster dispute decisions, faster seller payout — <Link href="/premium">compare</Link></strong></div>
        </div>
        <p style={{ color: "var(--ink-soft)" }}>
          Paying outside Pazebook — for example to a seller&apos;s personal bKash number — removes your
          protection. If a seller asks you to do that, that is the moment to stop.
        </p>
        <p className="action-row">
          <Link href="/search?payment=protected" className="btn btn-gold">
            <ShieldIcon size={15} /> Shop with Protected Payment
          </Link>{" "}
          <Link href="/checkout?product=earbuds-soundpods" className="btn btn-outline">Try the demo checkout</Link>
        </p>
      </section>

      <style>{`@media (max-width: 820px){ .trust-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
