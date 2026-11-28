import Link from "next/link";
import HeroSearch from "@/components/HeroSearch";
import EscrowStepper from "@/components/EscrowStepper";
import { ProductCard } from "@/components/ProductCard";
import { ShieldIcon, TrustBadge } from "@/components/TrustBadge";
import { categories, delivered, pageBySlug, pages, products, productsOfPage, taka } from "@/lib/data";

export default function HomePage() {
  const trending = [...products].sort((a, b) => b.ordersCompleted - a.ordersCompleted).slice(0, 8);
  const verifiedPages = pages.filter((p) => p.tier === "Trusted" || p.tier === "Verified").slice(0, 4);
  const popular = ["Wireless earbuds", "Panjabi", "Honey", "Redmi Note 13", "Saree", "Tea"];
  const heroProduct = trending[0];
  const heroPage = pageBySlug(heroProduct.pageSlug);
  const trustPage = pages[0]; // Gadget Zone BD — Trust Score 92 in the catalogue data

  return (
    <>
      {/* Hero: gradient + dots, pill badge, big headline, search, trust row,
          and floating mini-cards built from the real catalogue data. */}
      <section className="hero-mkt">
        <div className="wrap hero-mkt-inner">
          <p className="hero-badge">
            <ShieldIcon size={14} /> Protected Payment on every eligible order
          </p>
          <h1 className="hero-title">
            Compare Facebook Page prices.
            <span className="hero-title-accent"> Pay only when you receive it.</span>
          </h1>
          <p className="hero-sub">
            Search products from Facebook Pages, compare delivered prices and Trust Scores,
            and check out with Protected Payment — your money is released to the seller
            only after your order arrives.
          </p>
          <HeroSearch />
          <div className="hero-cta-row">
            <Link href="/escrow" className="btn btn-outline hero-cta-secondary">See how it works</Link>
            <div className="hero-scope">
              <span className="hero-scope-label">Popular:</span>
              {popular.map((term) => (
                <Link key={term} href={`/search?q=${encodeURIComponent(term)}`}>
                  {term}
                </Link>
              ))}
            </div>
          </div>
          <div className="trust-row">
            <span className="avatar-stack" aria-hidden="true">
              {verifiedPages.map((p, i) => (
                <span key={p.slug} className={`avatar-dot avatar-t${i + 1}`}>{p.name.charAt(0)}</span>
              ))}
            </span>
            <span>Facebook Page shops, checked and scored one by one</span>
          </div>

          {/* Floating depth cards — real catalogue data, no decoration-only boxes */}
          <div className="hero-cards">
            <Link href={`/product/${heroProduct.id}`} className="mini-card mini-product">
              <span className="mini-tile" style={{ ["--hue" as string]: heroProduct.hue }} aria-hidden="true">
                {heroProduct.title.charAt(0)}
              </span>
              <span className="mini-body">
                <span className="mini-title">{heroProduct.title}</span>
                <span className="mini-sub">{heroPage?.name} · {taka(delivered(heroProduct))} delivered</span>
              </span>
            </Link>
            <Link href={`/page/${trustPage.slug}`} className="mini-card mini-trust">
              <span className="mini-score">{trustPage.trustScore}</span>
              <span className="mini-body">
                <span className="mini-title">{trustPage.name}</span>
                <span className="mini-sub">Trust Score · {trustPage.ordersCompleted.toLocaleString()} completed orders</span>
              </span>
              <TrustBadge tier={trustPage.tier} />
            </Link>
            <div className="mini-card mini-order">
              <span className="mini-check" aria-hidden="true">✓</span>
              <span className="mini-body">
                <span className="mini-title">Order confirmed</span>
                <span className="mini-sub">{heroProduct.title.split(" — ")[0]} · {taka(delivered(heroProduct))} · Cash on Delivery</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Category tiles */}
      <section className="section band-white">
        <div className="wrap">
          <p className="eyebrow">Browse</p>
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
          <p className="eyebrow">Trending</p>
          <h2 className="section-title">Trending products</h2>
          <p className="section-sub">Prices include delivery — the total is what you pay.</p>
          <div className="card-grid">
            {trending.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* How Protected Payment works — blue gradient panel, white steps */}
      <section className="section">
        <div className="wrap">
          <div className="escrow-band band-grad">
            <p className="eyebrow eyebrow-light">How it works</p>
            <h2 className="section-title">How Protected Payment works</h2>
            <p className="section-sub">
              Pazebook holds your money — the seller is paid only after you confirm delivery.
              Protection is free on every eligible order.
            </p>
            <EscrowStepper current={2} />
            <p style={{ marginBottom: 0 }}>
              <Link href="/escrow" className="band-grad-link">How it works, in full →</Link>
            </p>
          </div>
        </div>
      </section>

      {/* Verified Pages */}
      <section className="section band-white">
        <div className="wrap">
          <p className="eyebrow">Why Pazebook</p>
          <h2 className="section-title">Verified Pages near you</h2>
          <div className="card-grid">
            {verifiedPages.map((p) => (
              <article key={p.slug} className="panel page-spot-card" style={{ padding: 16 }}>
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

      {/* Seller CTA */}
      <section className="section" style={{ paddingBottom: 8 }}>
        <div className="wrap">
          <div className="panel seller-cta seller-cta-mkt" style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <p className="eyebrow">For Page owners</p>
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
