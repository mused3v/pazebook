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
      {/* Hero: headline + search + one quiet trust line */}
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
          <p className="trust-line">
            <ShieldIcon /> Protected Payment — the seller is paid only after you confirm delivery.
          </p>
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

      {/* Trending products */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Trending products</h2>
          <p className="section-sub">Prices include delivery — the total is what you pay.</p>
          <div className="card-grid">
            {trending.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* How Protected Payment works — one calm band, details on /escrow */}
      <section className="section">
        <div className="wrap">
          <div className="escrow-band">
            <h2 className="section-title">How Protected Payment works</h2>
            <p className="section-sub">
              Pazebook holds your money — the seller is paid only after you confirm delivery.
              Protection is free on every eligible order.
            </p>
            <EscrowStepper current={2} />
            <p style={{ marginBottom: 0 }}>
              <Link href="/escrow">How it works, in full →</Link>
            </p>
          </div>
        </div>
      </section>

      {/* Verified Pages */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Verified Pages near you</h2>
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
                  {p.district} · {p.ordersCompleted.toLocaleString()} completed orders ·{" "}
                  {productsOfPage(p.slug).length} products
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Seller CTA — the one secondary action on the page */}
      <section className="section" style={{ paddingBottom: 8 }}>
        <div className="wrap">
          <div className="panel seller-cta" style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h2 className="section-title" style={{ marginBottom: 4 }}>Sell on a Facebook Page?</h2>
              <p style={{ color: "var(--ink-soft)", margin: 0, maxWidth: 620 }}>
                Claim your Page and offer Protected Payment — buyers trust you more, and you get
                real orders instead of fake COD bookings.
              </p>
            </div>
            <Link href="/for-pages" className="btn btn-primary">
              For Page Owners
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
