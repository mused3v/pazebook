import Link from "next/link";
import { delivered, pageBySlug, taka, type Product } from "@/lib/data";
import { ShieldIcon, Stars, TrustBadge } from "./TrustBadge";

export function ProductTile({ product }: { product: Product }) {
  const page = pageBySlug(product.pageSlug)!;
  return (
    <div className="product-tile" style={{ ["--hue" as string]: product.hue }} aria-hidden="true">
      <span>{product.title.charAt(0)}</span>
    </div>
  );
}

/** Card used in grids (landing, page profile, mobile results). */
export function ProductCard({ product }: { product: Product }) {
  const page = pageBySlug(product.pageSlug)!;
  return (
    <article className="product-card">
      <Link href={`/product/${product.id}`} className="product-card-media">
        <ProductTile product={product} />
        {product.discountPct > 0 && <span className="offer-tag">−{product.discountPct}% offer</span>}
      </Link>
      <div className="product-card-body">
        <Link href={`/product/${product.id}`} className="product-card-title">
          {product.title}
        </Link>
        <div className="product-card-page">
          <Link href={`/page/${page.slug}`}>{page.name}</Link>
          <TrustBadge tier={page.tier} score={page.trustScore} />
        </div>
        <div className="product-card-meta">
          <Stars rating={product.rating} /> {product.rating} · {product.ordersCompleted} orders · {product.deliveryDays}
        </div>
        <p className="price-line">
          <strong>{taka(product.price)}</strong> + {taka(product.deliveryCharge)} delivery ={" "}
          <strong className="price-total">{taka(delivered(product))} total</strong>
        </p>
        <div className="tag-row">
          {product.protectedAvailable && (
            <span className="tag tag-protected">
              <ShieldIcon size={12} /> Protected Payment
            </span>
          )}
          {product.codAvailable && <span className="tag">COD available</span>}
        </div>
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
          <Stars rating={product.rating} /> {product.rating} · {product.ordersCompleted} completed orders
          {product.discountPct > 0 && <span className="offer-inline"> · −{product.discountPct}% offer</span>}
        </div>
        <div className="tag-row">
          {product.protectedAvailable && (
            <span className="tag tag-protected">
              <ShieldIcon size={12} /> Protected Payment
            </span>
          )}
          {product.codAvailable && <span className="tag">COD</span>}
          <span className="tag">{product.condition}</span>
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
