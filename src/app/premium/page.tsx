import Link from "next/link";
import { ShieldIcon } from "@/components/TrustBadge";

export const metadata = { title: "Premium — Pazebook" };

const rows: { label: string; free: React.ReactNode; premium: React.ReactNode }[] = [
  {
    label: "Protected Payment (escrow hold & release)",
    free: <span className="free-note">Included — free</span>,
    premium: <span className="free-note">Included — free</span>,
  },
  {
    label: "Protection cover per order",
    free: "Up to ৳10,000",
    premium: "Up to ৳100,000",
  },
  {
    label: "Trust Scores & Verified Page badges",
    free: <span className="free-note">Always visible — free</span>,
    premium: <span className="free-note">Always visible — free</span>,
  },
  {
    label: "Filing a dispute",
    free: <span className="free-note">Free — decision within 3 days</span>,
    premium: "Free — priority decision within 24 hours",
  },
  {
    label: "Refund when a claim succeeds",
    free: <span className="free-note">Full refund — free</span>,
    premium: <span className="free-note">Full refund — free</span>,
  },
  {
    label: "Seller payout speed (for Page owners)",
    free: "Standard release after buyer confirms",
    premium: "Fast-track release for Trusted sellers",
  },
  {
    label: "Trusted-Customer status",
    free: "Earned through successful protected orders (progress shown in your account)",
    premium: "Earned the same way — Premium accelerates verification steps, it never buys the status",
  },
  {
    label: "Page Transparency & history data",
    free: <span className="free-note">Free for everyone</span>,
    premium: <span className="free-note">Free for everyone</span>,
  },
];

export default function PremiumPage() {
  return (
    <div className="wrap" style={{ paddingTop: 24, maxWidth: 980 }}>
      <h1 style={{ fontSize: 26 }}>Free vs Premium</h1>
      <p style={{ color: "var(--ink-soft)", maxWidth: 740, marginTop: 0 }}>
        Read the first rows carefully: <strong>safety is not for sale.</strong> Protected Payment, Trust Scores,
        dispute filing and refunds are free for every eligible order — the same rule Shopee Guarantee, eBay
        Money Back Guarantee and AirCover follow. Premium buys a <em>service level</em>: higher cover, faster
        decisions, faster payout, and an earned Trusted-Customer fast-track.
      </p>

      <div className="compare-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th style={{ width: "34%" }}>What you get</th>
              <th>Free — every account</th>
              <th className="col-premium">Premium</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <td><strong>{r.label}</strong></td>
                <td>{r.free}</td>
                <td className="col-premium">{r.premium}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: 18, marginTop: 0, display: "flex", gap: 8, alignItems: "center" }}>
          <ShieldIcon size={18} /> The integrity rule
        </h2>
        <p style={{ color: "var(--ink-soft)", margin: 0 }}>
          No payment — from a buyer or a Page — can buy a higher Trust Score, a Verified badge, or the removal
          of a legitimate negative review. The moment a badge looks bought, every badge on Pazebook becomes
          worthless. Premium is priced as a monthly service for people who order or sell often; exact pricing
          will be published before launch and shown next to the benefit it buys — never as a surprise at
          checkout.
        </p>
      </div>

      <p className="action-row" style={{ marginTop: 18 }}>
        <Link href="/search?payment=protected" className="btn btn-primary">Start with free Protected Payment</Link>{" "}
        <Link href="/escrow" className="btn btn-gold">How escrow works</Link>
      </p>
    </div>
  );
}
