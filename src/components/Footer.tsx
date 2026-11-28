import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <p className="footer-brand">pazebook</p>
          <p className="footer-note">
            Compare Facebook Page shops by delivered price and trust — and pay through
            Protected Payment, where the seller is paid only after you confirm delivery.
          </p>
          <p className="footer-note" style={{ marginTop: 8 }}>
            Products and Pages shown are sample listings while Pazebook launches. Protected Payment
            holds funds with a licensed payment partner and releases them only after delivery is confirmed.
          </p>
        </div>
        <div>
          <p className="footer-head">Explore</p>
          <Link href="/search">Search products</Link>
          <Link href="/escrow">How Protected Payment works</Link>
          <Link href="/premium">Free vs Premium</Link>
        </div>
        <div>
          <p className="footer-head">For Page owners</p>
          <Link href="/for-pages">For Page Owners</Link>
          <Link href="/owner/login">Owner login</Link>
        </div>
      </div>
    </footer>
  );
}
