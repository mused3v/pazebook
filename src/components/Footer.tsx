import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <p className="footer-brand">pazebook</p>
          <p className="footer-note">
            Pazebook is the AI agent platform for Facebook Page owners — one assistant that
            answers, sells, delivers updates and reports, while you monitor everything
            and approve the big things.
          </p>
          <p className="footer-note" style={{ marginTop: 8 }}>
            Products and Pages shown are sample listings while Pazebook launches. When
            Protected Payment launches, funds will be held by a licensed payment partner
            and released only after delivery is confirmed.
          </p>
        </div>
        <div>
          <p className="footer-head">Platform</p>
          <Link href="/owner/agent">Page Agent</Link>
          <Link href="/for-pages">Services</Link>
          <Link href="/#monitoring">Monitoring</Link>
          <Link href="/premium">Pricing</Link>
        </div>
        <div>
          <p className="footer-head">Coming next</p>
          <Link href="/page/gadget-zone-bd">Page Scanner &amp; Trust Score</Link>
          <Link href="/escrow">Protected Payment</Link>
          <Link href="/search">Product Discovery &amp; Search</Link>
        </div>
        <div>
          <p className="footer-head">Account</p>
          <Link href="/owner/login">Owner login</Link>
          <Link href="/owner">Owner dashboard</Link>
        </div>
      </div>
    </footer>
  );
}
