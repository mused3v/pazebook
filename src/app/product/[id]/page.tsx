import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductTile } from "@/components/ProductCard";
import { ShieldIcon, Stars, TrustBadge } from "@/components/TrustBadge";
import { delivered, pageBySlug, productById, products, taka } from "@/lib/data";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = productById(id);
  if (!product) notFound();
  const page = pageBySlug(product.pageSlug)!;
  const total = delivered(product);

  return (
    <div className="wrap" style={{ paddingTop: 24, paddingBottom: 8 }}>
      <p style={{ fontSize: 14 }}>
        <Link href="/search">Search</Link> · <Link href={`/search?category=${encodeURIComponent(product.category)}`}>{product.category}</Link> · {product.title}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 460px) 1fr", gap: 28 }} className="trust-grid">
        <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)" }}>
          <ProductTile product={product} />
          <p style={{ margin: 0, padding: "8px 12px", fontSize: 13, color: "var(--ink-faint)", background: "var(--surface)" }}>
            Photo from the Page (demo placeholder)
          </p>
        </div>

        <div>
          <h1 style={{ fontSize: 25 }}>{product.title}</h1>
          <p style={{ color: "var(--ink-soft)", marginTop: 0 }}>{product.blurb}</p>
          <p>
            <Stars rating={product.rating} /> {product.rating} · {product.ordersCompleted} completed orders ·{" "}
            {product.condition}
            {product.discountPct > 0 && <span className="offer-inline"> · −{product.discountPct}% offer</span>}
          </p>

          {/* Delivered-price breakdown */}
          <div className="panel" style={{ padding: "6px 18px", maxWidth: 460 }}>
            <div className="kv"><span>Product price</span><strong>{taka(product.price)}</strong></div>
            <div className="kv"><span>Delivery to Dhaka</span><strong>{taka(product.deliveryCharge)}</strong></div>
            <div className="kv"><span><strong>Delivered total</strong></span><strong style={{ color: "var(--trust)", fontSize: 18 }}>{taka(total)}</strong></div>
            <p style={{ fontSize: 13.5, color: "var(--ink-faint)" }}>
              No extra charges appear later. Delivery in {product.deliveryDays}.
            </p>
          </div>

          {/* Seller trust summary */}
          <div className="panel" style={{ padding: 16, marginTop: 16, maxWidth: 460 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <span className="page-avatar" style={{ width: 42, height: 42, fontSize: 17 }}>{page.name.charAt(0)}</span>
              <Link href={`/page/${page.slug}`} style={{ color: "var(--ink)", fontWeight: 700 }}>{page.name}</Link>
              <TrustBadge tier={page.tier} score={page.trustScore} />
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 14.5, color: "var(--ink-soft)" }}>
              {page.district} · On-time delivery {page.onTimePct}% · Disputes {page.disputeRatePct}% · Responds{" "}
              {page.responseTimeLabel} · Page since {page.createdDate}
            </p>
          </div>

          {/* Protected Payment panel */}
          {product.protectedAvailable ? (
            <div className="panel buy-panel" style={{ marginTop: 16, maxWidth: 460, borderColor: "var(--trust)" }}>
              <p style={{ margin: "0 0 6px", fontWeight: 700, color: "var(--trust)", display: "flex", gap: 8, alignItems: "center" }}>
                <ShieldIcon size={18} /> Pazebook Protected Payment — free
              </p>
              <p style={{ margin: "0 0 12px", fontSize: 14.5, color: "var(--ink-soft)" }}>
                Pazebook holds your {taka(total)} until you confirm you received this order. The seller is paid
                after that — or automatically when the protection window ends.{" "}
                <Link href="/escrow">How it works</Link>
              </p>
              <Link href={`/checkout?product=${product.id}`} className="btn btn-trust" style={{ marginRight: 10 }}>
                Buy with Protected Payment
              </Link>
              {product.codAvailable && <span style={{ fontSize: 14, color: "var(--ink-soft)" }}>or choose COD at checkout (not covered)</span>}
            </div>
          ) : (
            <div className="panel buy-panel" style={{ marginTop: 16, maxWidth: 460, borderColor: "var(--amber)", background: "var(--amber-bg)" }}>
              <p style={{ margin: "0 0 6px", fontWeight: 700, color: "var(--amber)" }}>Protected Payment not available from this Page yet</p>
              <p style={{ margin: "0 0 12px", fontSize: 14.5, color: "var(--ink-soft)" }}>
                This order would be Cash on Delivery only, which Pazebook does not cover. Consider a Verified Page
                selling a similar product.
              </p>
              <Link href={`/search?q=${encodeURIComponent(product.category)}&payment=protected`} className="btn btn-outline">
                Find protected alternatives
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`@media (max-width: 820px){ .trust-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
