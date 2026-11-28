import Link from "next/link";
import HeroSearch from "@/components/HeroSearch";
import EscrowStepper from "@/components/EscrowStepper";
import { ProductCard } from "@/components/ProductCard";
import { ShieldIcon, TrustBadge } from "@/components/TrustBadge";
import { categories, pages, products, productsOfPage } from "@/lib/data";

export default function HomePage() {
  const trending = [...products].sort((a, b) => b.ordersCompleted - a.ordersCompleted).slice(0, 8);
  const verifiedPages = pages.filter((p) => p.tier === "Trusted" || p.tier === "Verified").slice(0, 4);
  const popular = ["Wireless earbuds", "Panjabi", "Honey", "Redmi Note 13", "Saree", "Tea"];

  return (
    <>
      {/* 1-line proposition + search hero + trust strip */}
      <section className="hero">
        <div className="wrap">
          <h1 className="hero-prop">
            Compare Facebook Page prices. <em>Pay only when you receive it.</em>
          </h1>
          <HeroSearch />
          <div className="hero-scope">
            <span style={{ fontSize: 14, color: "var(--ink-faint)", padding: "4px 0" }}>Popular:</span>
            {popular.map((term) => (
              <Link key={term} href={`/search?q=${encodeURIComponent(term)}`}>
                {term}
              </Link>
            ))}
          </div>
          <div className="trust-strip">
            <span>
              <ShieldIcon /> Protected Payment — seller is paid only after you confirm delivery
            </span>
            <span>Verified Pages with public Trust Scores</span>
            <span>COD available on most Pages</span>
          </div>
        </div>
      </section>

      {/* Category tiles */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Browse categories</h2>
          <div className="tile-grid">
            {categories.map((c) => (
              <Link key={c} className="tile" href={`/search?category=${encodeURIComponent(c)}`}>
                {c}
                <small>{products.filter((p) => p.category === c).length} products · {pages.filter((p) => p.categories.includes(c)).length} Pages</small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured / trending products */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Trending products from Facebook Pages</h2>
          <p className="section-sub">Every price shows the delivery charge — the total is what you actually pay.</p>
          <div className="card-grid">
            {trending.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* How escrow protection works */}
      <section className="section">
        <div className="wrap">
          <div className="escrow-band">
            <h2 className="section-title">
              How Protected Payment works <span style={{ color: "var(--gold)" }}>· Escrow, in plain words</span>
            </h2>
            <p className="section-sub">
              Your money is held safely by Pazebook — not paid to the seller — until you confirm you received
              your order. Protection is <strong>free on every eligible order</strong>. It is never sold.
            </p>
            <EscrowStepper current={2} />
            <p style={{ color: "var(--ink-soft)", maxWidth: 720 }}>
              If you don&apos;t act, the seller is paid automatically after the protection window ends — the
              countdown is always shown on your order page, and you can report a problem or extend protection
              from the same place. <Link href="/escrow">See the full escrow guide →</Link>
            </p>
          </div>
        </div>
      </section>

      {/* Verified Pages strip */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Verified Pages near you</h2>
          <p className="section-sub">Identity and trade licence checked by Pazebook. Scores come from completed, protected orders.</p>
          <div className="card-grid">
            {verifiedPages.map((p) => (
              <article key={p.slug} className="panel" style={{ padding: 16 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span className="page-avatar">{p.name.charAt(0)}</span>
                  <div>
                    <Link href={`/page/${p.slug}`} style={{ color: "var(--ink)", fontWeight: 700 }}>
                      {p.name}
                    </Link>
                    <div>
                      <TrustBadge tier={p.tier} score={p.trustScore} />
                    </div>
                  </div>
                </div>
                <p style={{ color: "var(--ink-soft)", fontSize: 14, margin: "10px 0 0" }}>
                  {p.district} · {p.ordersCompleted.toLocaleString()} completed orders · On-time {p.onTimePct}% ·{" "}
                  {productsOfPage(p.slug).length} products listed
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Premium strip */}
      <section className="section">
        <div className="wrap">
          <div className="panel panel-gold">
            <h2 className="section-title">Premium is a service level — never a safety fee</h2>
            <p style={{ color: "var(--ink-soft)", maxWidth: 760 }}>
              Protected Payment, Trust Scores and dispute filing are <span className="free-note">free for everyone</span>.
              Premium adds a higher cover cap (up to ৳100,000), priority dispute decisions within 24 hours, faster
              seller payout, and a Trusted-Customer fast-track you <em>earn</em> through successful orders.{" "}
              <Link href="/premium">Compare Free vs Premium →</Link>
            </p>
          </div>
        </div>
      </section>

      {/* Seller CTA */}
      <section className="section" style={{ paddingBottom: 8 }}>
        <div className="wrap">
          <div className="panel seller-cta" style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h2 className="section-title" style={{ marginBottom: 4 }}>Sell on a Facebook Page?</h2>
              <p style={{ color: "var(--ink-soft)", margin: 0, maxWidth: 620 }}>
                Claim your Page, get verified, and offer Protected Payment — buyers trust you more, and you get a
                “payment secured — ship now” signal instead of fake COD orders.
              </p>
            </div>
            <Link href="/escrow" className="btn btn-gold">
              Get Verified / Claim your Page
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
