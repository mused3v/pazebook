import Link from "next/link";
import { delivered, pageBySlug, taka, type Product } from "@/lib/data";
import { TrustBadge } from "./TrustBadge";

export function ProductTile({ product }: { product: Product }) {
  return (
    <div className="product-tile" style={{ ["--hue" as string]: product.hue }} aria-hidden="true">
      <span>{product.title.charAt(0)}</span>
    </div>
  );
}

/** Card used in grids (landing, page profile, mobile results).
    Calm by rule: photo, name, price, ONE trust signal — nothing else. */
export function ProductCard({ product }: { product: Product }) {
  const page = pageBySlug(product.pageSlug)!;
  return (
    <article className="product-card">
      <Link href={`/product/${product.id}`} className="product-card-media">
        <ProductTile product={product} />
      </Link>
      <div className="product-card-body">
        <Link href={`/product/${product.id}`} className="product-card-title">
          {product.title}
        </Link>
        <div className="product-card-page">
          <Link href={`/page/${page.slug}`}>{page.name}</Link>
          <TrustBadge tier={page.tier} score={page.trustScore} />
        </div>
        <p className="price-line">
          <strong className="price-total">{taka(delivered(product))}</strong>{" "}
          <span style={{ color: "var(--ink-faint)" }}>total, incl. delivery</span>
        </p>
      </div>
    </article>
  );
}

/** Wide comparison row used on desktop search results. */
export function ProductRow({ product }: { product: Product }) {
  const page = pageBySlug(product.pageSlug)!;
  return (
    <article className="product-row">
      <Link href={`/product/${product.id}`} className="product-row-media">
        <ProductTile product={product} />
      </Link>
      <div className="product-row-main">
        <Link href={`/product/${product.id}`} className="product-row-title">
          {product.title}
        </Link>
        <div className="product-card-meta">
          {product.ordersCompleted} completed orders · {product.deliveryDays}
        </div>
      </div>
      <div className="product-row-page">
        <Link href={`/page/${page.slug}`} className="row-page-name">
          {page.name}
        </Link>
        <TrustBadge tier={page.tier} score={page.trustScore} />
        <span className="row-page-district">{page.district}</span>
      </div>
      <div className="product-row-delivery">
        <span className="row-label">Delivery</span>
        <strong>{product.deliveryDays}</strong>
        <span>{taka(product.deliveryCharge)} charge</span>
      </div>
      <div className="product-row-price">
        <span className="row-label">Delivered price</span>
        <strong className="row-total">{taka(delivered(product))}</strong>
        <span>
          {taka(product.price)} + {taka(product.deliveryCharge)} delivery
        </span>
        <Link href={`/checkout?product=${product.id}`} className="btn btn-primary btn-sm">
          Buy protected
        </Link>
      </div>
    </article>
  );
}
