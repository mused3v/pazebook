import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ShieldIcon, Stars, TrustBadge } from "@/components/TrustBadge";
import { pageBySlug, pages, productsOfPage } from "@/lib/data";

export function generateStaticParams() {
  return pages.map((p) => ({ slug: p.slug }));
}

function barClass(v: number) {
  return v >= 80 ? "" : v >= 55 ? "mid" : "low";
}

export default async function PageProfile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pageBySlug(slug);
  if (!page) notFound();
  const items = productsOfPage(slug);
  const c = page.scoreComponents;

  const components: { label: string; display: string; bar: number; note: string }[] = [
    { label: "Identity verified", display: page.dbid ? "Checked" : "Not checked", bar: c.identity, note: page.tradeLicenceChecked ? `Trade licence checked ${page.tradeLicenceChecked}${page.dbid ? ` · ${page.dbid}` : ""}` : "No DBID or trade licence on file" },
    { label: "On-time delivery", display: `${c.onTimeDelivery}%`, bar: c.onTimeDelivery, note: "From completed Pazebook orders" },
    { label: "Dispute rate", display: `${page.disputeRatePct}%`, bar: Math.max(0, 100 - page.disputeRatePct * 12), note: "Share of orders opened as disputes — lower is better" },
    { label: "Response time", display: page.responseTimeLabel, bar: c.responseTime, note: "Median reply time to buyer messages" },
    { label: "Page age & history", display: `Since ${page.createdDate}`, bar: c.pageAge, note: "From Meta Page Transparency — the Page owner cannot edit this" },
  ];

  return (
    <div className="wrap" style={{ paddingTop: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <span className="page-avatar" style={{ width: 72, height: 72, fontSize: 28 }}>{page.name.charAt(0)}</span>
        <div style={{ flex: "1 1 280px" }}>
          <h1 style={{ fontSize: 26, margin: "0 0 4px" }}>{page.name}</h1>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <TrustBadge tier={page.tier} score={page.trustScore} />
            <span style={{ color: "var(--ink-soft)", fontSize: 14.5 }}>
              {page.district}, {page.division} · {page.categories.join(" · ")}
            </span>
          </div>
          <p style={{ margin: "6px 0 0", color: "var(--ink-soft)", fontSize: 14.5 }}>
            <Stars rating={page.rating} /> {page.rating} from {page.ratingCount} verified orders ·{" "}
            {page.ordersCompleted.toLocaleString()} completed orders
          </p>
        </div>
        <a className="btn btn-outline" href={`https://www.facebook.com/${page.slug}`} target="_blank" rel="noreferrer">
          View on Facebook ↗
        </a>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 24 }} className="trust-grid">
        {/* Trust Score breakdown */}
        <section className="panel" aria-label="Trust Score breakdown">
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <span className="score-big">{page.trustScore}</span>
            <div>
              <strong>Trust Score</strong> · {page.tier} Page
              <div style={{ color: "var(--ink-faint)", fontSize: 13.5 }}>
                Based on {page.ordersCompleted.toLocaleString()} completed orders · Updated {page.scoreUpdated}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 10 }}>
            {components.map((row) => (
              <div key={row.label} className="score-bar-row" style={{ gridTemplateColumns: "150px 1fr 92px" }}>
                <span>{row.label}</span>
                <span className="score-bar-track"><span className={`score-bar-fill ${barClass(row.bar)}`} style={{ width: `${row.bar}%`, display: "block" }} /></span>
                <strong style={{ textAlign: "right" }}>{row.display}</strong>
                <span style={{ gridColumn: "1 / -1", color: "var(--ink-faint)", fontSize: 13, border: "none" }}>{row.note}</span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 13.5, color: "var(--ink-faint)", marginBottom: 0 }}>
            A Trust Score can never be bought. It is calculated only from identity checks and real order
            outcomes, and it falls when performance falls.
          </p>
        </section>

        {/* Meta Transparency timeline */}
        <section className="panel" aria-label="Page history from Meta Transparency">
          <h2 style={{ fontSize: 18 }}>Page history — Meta Transparency</h2>
          <p style={{ color: "var(--ink-soft)", fontSize: 14.5, marginTop: 0 }}>
            Facts published by Meta that the Page owner cannot change. Shown neutrally — a name change alone
            is not a warning; a name change plus a category change is flagged.
          </p>
          <ul className="timeline">
            <li>
              <strong>Page created</strong> — {page.createdDate}
            </li>
            {page.nameChanges.map((nc) => (
              <li key={nc.date}>
                <strong>Renamed</strong> — “{nc.from}” → “{nc.to}” · {nc.date}
              </li>
            ))}
            <li>
              <strong>Managed from</strong> — {page.managerCountries.join(" · ")}
            </li>
            <li>
              <strong>Page merges</strong> — {page.merged ? "This Page was merged with another Page" : "No merges recorded"}
            </li>
            <li>
              <strong>Meta Verified</strong> — {page.metaVerified ? "Yes, identity confirmed by Meta" : "Not Meta Verified"}
            </li>
          </ul>
          <p style={{ fontSize: 13.5, color: "var(--ink-faint)" }}>
            Demo data mirrors the real Meta Page Transparency fields: creation date, previous names, manager
            countries, merges.
          </p>
        </section>
      </div>

      {/* Protection banner */}
      <div className="held-banner" style={{ marginTop: 20 }}>
        <ShieldIcon size={18} />
        {page.protectedAvailable ? (
          <span>Protected Payment is available on every order from this Page — free. Pazebook holds your money until you confirm delivery.</span>
        ) : (
          <span style={{ color: "var(--amber)" }}>This Page has not enabled Protected Payment yet. Orders here are COD only and are not covered — pay the seller directly only if you accept that risk.</span>
        )}
      </div>

      {/* Products */}
      <section className="section">
        <h2 className="section-title">Products from {page.name}</h2>
        {items.length === 0 ? (
          <p style={{ color: "var(--ink-soft)" }}>No products listed on Pazebook yet.</p>
        ) : (
          <div className="card-grid">
            {items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Reviews */}
      <section className="section" style={{ paddingBottom: 16 }}>
        <h2 className="section-title">Reviews from verified orders only</h2>
        <p className="section-sub">Only buyers with a completed Pazebook order can review. Pages cannot delete or hide reviews.</p>
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 24 }} className="trust-grid">
          <div className="panel" style={{ padding: 16 }}>
            {page.ratingDistribution.map((pct, i) => (
              <div key={i} className="dist-row">
                <span>{5 - i} ★</span>
                <span className="dist-track"><span className="dist-fill" style={{ width: `${pct}%`, display: "block" }} /></span>
                <span style={{ textAlign: "right" }}>{pct}%</span>
              </div>
            ))}
            <p style={{ fontSize: 13, color: "var(--ink-faint)", marginBottom: 0 }}>
              Distribution of {page.ratingCount} verified-order ratings.
            </p>
          </div>
          <div className="panel" style={{ padding: "4px 20px" }}>
            {page.reviews.map((r) => (
              <article key={r.author + r.date} className="review-card">
                <Stars rating={r.rating} /> <strong>{r.author}</strong>{" "}
                <span style={{ color: "var(--ink-faint)", fontSize: 13.5 }}>· Verified order · {r.date}</span>
                <p style={{ margin: "4px 0 2px", fontSize: 14.5, color: "var(--ink-soft)" }}>Product: {r.product}</p>
                <p style={{ margin: 0 }}>{r.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <p style={{ paddingBottom: 8 }}>
        <Link href="/search?tab=pages">← Compare other Pages</Link>
      </p>

      <style>{`@media (max-width: 820px){ .trust-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
