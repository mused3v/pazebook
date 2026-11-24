"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ProductCard, ProductRow } from "@/components/ProductCard";
import { ShieldIcon, TrustBadge } from "@/components/TrustBadge";
import {
  categories, delivered, districts, pageBySlug, pages, products, productsOfPage,
  tierRank, type TrustTier,
} from "@/lib/data";

type SortKey = "relevance" | "price-asc" | "price-desc" | "trust" | "fastest" | "rating";

export default function SearchClient() {
  const sp = useSearchParams();
  const router = useRouter();

  const q = sp.get("q") ?? "";
  const tab = sp.get("tab") === "pages" ? "pages" : "products";
  const category = sp.get("category") ?? "";
  const district = sp.get("district") ?? "";
  const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : null;
  const minTrust = sp.get("minTrust") ? Number(sp.get("minTrust")) : 0;
  const payment = sp.get("payment") ?? "any"; // any | protected | cod
  const minRating = sp.get("minRating") ? Number(sp.get("minRating")) : 0;
  const offersOnly = sp.get("offers") === "1";
  const verifiedOnly = sp.get("verified") === "1";
  const sort = (sp.get("sort") ?? "relevance") as SortKey;

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    router.replace(`/search?${next.toString()}`, { scroll: false });
  };

  const needle = q.trim().toLowerCase();
  const matchText = (...texts: string[]) => !needle || texts.some((t) => t.toLowerCase().includes(needle));

  const productResults = useMemo(() => {
    let list = products.filter((p) => {
      const page = pageBySlug(p.pageSlug)!;
      if (!matchText(p.title, p.category, page.name)) return false;
      if (category && p.category !== category) return false;
      if (district && page.district !== district) return false;
      if (maxPrice !== null && delivered(p) > maxPrice) return false;
      if (page.trustScore < minTrust) return false;
      if (payment === "protected" && !p.protectedAvailable) return false;
      if (payment === "cod" && !p.codAvailable) return false;
      if (p.rating < minRating) return false;
      if (offersOnly && p.discountPct === 0) return false;
      if (verifiedOnly && tierRank[page.tier] < tierRank["Verified"]) return false;
      return true;
    });
    const page = (p: (typeof list)[number]) => pageBySlug(p.pageSlug)!;
    switch (sort) {
      case "price-asc": list = [...list].sort((a, b) => delivered(a) - delivered(b)); break;
      case "price-desc": list = [...list].sort((a, b) => delivered(b) - delivered(a)); break;
      case "trust": list = [...list].sort((a, b) => page(b).trustScore - page(a).trustScore); break;
      case "fastest": list = [...list].sort((a, b) => a.deliverySpeed - b.deliverySpeed); break;
      case "rating": list = [...list].sort((a, b) => b.rating - a.rating); break;
      default: list = [...list].sort((a, b) => b.ordersCompleted - a.ordersCompleted);
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category, district, maxPrice, minTrust, payment, minRating, offersOnly, verifiedOnly, sort]);

  const pageResults = useMemo(() => {
    let list = pages.filter((p) => {
      if (!matchText(p.name, p.district, ...p.categories)) return false;
      if (category && !p.categories.includes(category)) return false;
      if (district && p.district !== district) return false;
      if (p.trustScore < minTrust) return false;
      if (payment === "protected" && !p.protectedAvailable) return false;
      if (payment === "cod" && !p.codAvailable) return false;
      if (p.rating < minRating) return false;
      if (verifiedOnly && tierRank[p.tier] < tierRank["Verified"]) return false;
      return true;
    });
    switch (sort) {
      case "trust": list = [...list].sort((a, b) => b.trustScore - a.trustScore); break;
      case "rating": list = [...list].sort((a, b) => b.rating - a.rating); break;
      case "fastest": list = [...list].sort((a, b) => b.onTimePct - a.onTimePct); break;
      default: list = [...list].sort((a, b) => b.ordersCompleted - a.ordersCompleted);
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category, district, minTrust, payment, minRating, verifiedOnly, sort]);

  const chips: { label: string; clear: () => void }[] = [];
  if (category) chips.push({ label: `Category: ${category}`, clear: () => set({ category: null }) });
  if (district) chips.push({ label: `District: ${district}`, clear: () => set({ district: null }) });
  if (maxPrice !== null) chips.push({ label: `Up to ৳${maxPrice.toLocaleString()} delivered`, clear: () => set({ maxPrice: null }) });
  if (minTrust > 0) chips.push({ label: `Trust ${minTrust}+`, clear: () => set({ minTrust: null }) });
  if (payment === "protected") chips.push({ label: "Protected Payment", clear: () => set({ payment: null }) });
  if (payment === "cod") chips.push({ label: "COD available", clear: () => set({ payment: null }) });
  if (minRating > 0) chips.push({ label: `Rated ${minRating}★+`, clear: () => set({ minRating: null }) });
  if (offersOnly) chips.push({ label: "On offer", clear: () => set({ offers: null }) });
  if (verifiedOnly) chips.push({ label: "Verified Pages only", clear: () => set({ verified: null }) });

  const clearAll = () => router.replace(q ? `/search?q=${encodeURIComponent(q)}&tab=${tab}` : `/search?tab=${tab}`);

  return (
    <div className="wrap" style={{ paddingTop: 20, paddingBottom: 8 }}>
      <div className="entity-tabs" role="tablist" aria-label="Search scope">
        <button className={tab === "products" ? "active" : ""} onClick={() => set({ tab: null })}>
          Products ({products.length})
        </button>
        <button className={tab === "pages" ? "active" : ""} onClick={() => set({ tab: "pages" })}>
          Pages ({pages.length})
        </button>
      </div>

      <div className="results-layout">
        {/* ------------------------- Filter rail ------------------------- */}
        <aside className="filter-rail" aria-label="Filters">
          <h3>Category</h3>
          <select value={category} onChange={(e) => set({ category: e.target.value || null })} aria-label="Category">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <h3>Seller district</h3>
          <select value={district} onChange={(e) => set({ district: e.target.value || null })} aria-label="District">
            <option value="">All districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          {tab === "products" && (
            <>
              <h3>Delivered price (product + delivery)</h3>
              <div className="price-inputs">
                <input
                  type="number" min={0} placeholder="Max ৳ total"
                  value={maxPrice ?? ""}
                  onChange={(e) => set({ maxPrice: e.target.value || null })}
                  aria-label="Maximum delivered price"
                />
              </div>
              <label><input type="checkbox" checked={offersOnly} onChange={(e) => set({ offers: e.target.checked ? "1" : null })} /> On offer only</label>
            </>
          )}

          <h3>Page Trust</h3>
          {[0, 60, 80].map((v) => (
            <label key={v}>
              <input type="radio" name="trust" checked={minTrust === v} onChange={() => set({ minTrust: v === 0 ? null : String(v) })} />
              {v === 0 ? "Any Page" : `Trust Score ${v}+`}
            </label>
          ))}
          <label>
            <input type="checkbox" checked={verifiedOnly} onChange={(e) => set({ verified: e.target.checked ? "1" : null })} />
            Verified Pages only
          </label>

          <h3>Payment</h3>
          <label><input type="radio" name="pay" checked={payment === "any"} onChange={() => set({ payment: null })} /> Any payment</label>
          <label><input type="radio" name="pay" checked={payment === "protected"} onChange={() => set({ payment: "protected" })} /> Protected Payment (escrow)</label>
          <label><input type="radio" name="pay" checked={payment === "cod"} onChange={() => set({ payment: "cod" })} /> Cash on Delivery</label>

          <h3>Quality</h3>
          {[0, 4, 4.5].map((v) => (
            <label key={v}>
              <input type="radio" name="rating" checked={minRating === v} onChange={() => set({ minRating: v === 0 ? null : String(v) })} />
              {v === 0 ? "Any rating" : `Rated ${v}★ and up`}
            </label>
          ))}
        </aside>

        {/* --------------------------- Results --------------------------- */}
        <section>
          <div className="results-head">
            <h1>{q ? `Results for “${q}”` : tab === "products" ? "All products" : "All Pages"}</h1>
            <span className="results-count">
              {tab === "products" ? productResults.length : pageResults.length} {tab} · prices include delivery to Dhaka
            </span>
            <label className="sort-bar">
              Sort by
              <select value={sort} onChange={(e) => set({ sort: e.target.value === "relevance" ? null : e.target.value })} aria-label="Sort results">
                <option value="relevance">Best match</option>
                <option value="price-asc">Delivered price: low → high</option>
                <option value="price-desc">Delivered price: high → low</option>
                <option value="trust">Page Trust: high → low</option>
                <option value="fastest">Fastest delivery</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="chip-row" aria-label="Applied filters">
              {chips.map((c) => (
                <span key={c.label} className="chip">
                  {c.label}
                  <button onClick={c.clear} aria-label={`Remove filter ${c.label}`}>×</button>
                </span>
              ))}
              <button className="chip chip-clear" onClick={clearAll}>Clear all filters</button>
            </div>
          )}

          {tab === "products" ? (
            productResults.length === 0 ? (
              <div className="empty-state">
                <p><strong>No products match those filters.</strong></p>
                <p>Try removing a filter — or <button className="chip chip-clear" onClick={clearAll}>clear all filters</button> to see everything.</p>
                <p style={{ fontSize: 14 }}>No Page indexed yet for this product? That is supply research for us — thank you.</p>
              </div>
            ) : (
              <>
                <div className="result-rows desktop-rows">
                  {productResults.map((p) => <ProductRow key={p.id} product={p} />)}
                </div>
                <div className="card-grid mobile-cards">
                  {productResults.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </>
            )
          ) : pageResults.length === 0 ? (
            <div className="empty-state">
              <p><strong>No Pages match those filters.</strong></p>
              <p><button className="chip chip-clear" onClick={clearAll}>Clear all filters</button></p>
            </div>
          ) : (
            <div className="result-rows">
              {pageResults.map((p) => (
                <article key={p.slug} className="page-row">
                  <span className="page-avatar">{p.name.charAt(0)}</span>
                  <div style={{ flex: "1 1 260px" }}>
                    <Link href={`/page/${p.slug}`} style={{ color: "var(--ink)", fontWeight: 700, fontSize: 17 }}>
                      {p.name}
                    </Link>{" "}
                    <TrustBadge tier={p.tier} score={p.trustScore} />
                    <p style={{ margin: "4px 0 0", color: "var(--ink-soft)", fontSize: 14.5 }}>
                      {p.district} · {p.categories.join(" · ")} · {p.ordersCompleted.toLocaleString()} completed orders ·
                      On-time {p.onTimePct}% · Disputes {p.disputeRatePct}% · Responds {p.responseTimeLabel}
                    </p>
                    <div className="tag-row">
                      {p.protectedAvailable && <span className="tag tag-protected"><ShieldIcon size={12} /> Protected Payment</span>}
                      {p.codAvailable && <span className="tag">COD available</span>}
                      <span className="tag">{productsOfPage(p.slug).length} products on Pazebook</span>
                    </div>
                  </div>
                  <Link href={`/page/${p.slug}`} className="btn btn-outline btn-sm">View trust profile</Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <style>{`
        .mobile-cards { display: none; }
        @media (max-width: 820px) {
          .desktop-rows { display: none; }
          .mobile-cards { display: grid; }
        }
      `}</style>
    </div>
  );
}
