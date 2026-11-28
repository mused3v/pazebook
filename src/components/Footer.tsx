import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <p className="footer-brand">pazebook</p>
          <p className="footer-note">
            Search Facebook Page shops, compare delivered prices, check Page trust — and pay through
            Protected Payment, where the seller is paid only after you confirm delivery.
          </p>
        </div>
        <div>
          <p className="footer-head">Trust &amp; Safety</p>
          <Link href="/escrow">How Protected Payment works</Link>
          <Link href="/premium">Free vs Premium</Link>
          <Link href="/search?tab=pages">Verified Pages</Link>
        </div>
        <div>
          <p className="footer-head">For Page owners</p>
          <Link href="/for-pages">Claim your Page</Link>
          <Link href="/owner/login">Owner login</Link>
          <Link href="/escrow">Get the Protected Payment badge</Link>
          <Link href="/premium">Seller Premium — faster payout</Link>
        </div>
        <div>
          <p className="footer-head">Demo note</p>
          <p className="footer-note">
            This is a design prototype. Products, Pages, scores and orders are realistic demo data —
            no real money moves and no real Facebook data is shown.
          </p>
        </div>
      </div>
    </footer>
  );
}
