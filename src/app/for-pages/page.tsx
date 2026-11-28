import Link from "next/link";
import { DEMO_SERVICES } from "@/lib/platform";

export const metadata = {
  title: "For Page Owners — Pazebook Agent Platform",
  description:
    "Connect your Facebook Page, test AI services in a sandbox, and get a personal AI agent for sales and page management. You approve every post, email and refund.",
};

export default function ForPages() {
  return (
    <div className="wrap for-pages">
      <section className="section">
        <h1 className="section-title fp-title" style={{ fontSize: 26 }}>For Page Owners</h1>
        <p className="section-sub" style={{ maxWidth: 640 }}>
          One login for your whole shop. Connect your Page the official way, test
          each service in a sandbox first, then switch on your personal AI agent.
        </p>
        <p className="fp-actions">
          <Link className="btn btn-primary" href="/owner/login">Owner login</Link>
        </p>
      </section>

      <section className="section">
        <h2 className="section-title">How it works</h2>
        <div className="owner-grid">
          <div className="owner-card">
            <h3>1. Create your account</h3>
            <p>Sign up with your own email and password. Your login is yours — we never ask for your Facebook password, OTP, or any developer key.</p>
          </div>
          <div className="owner-card">
            <h3>2. Connect your Page</h3>
            <p>Tap Connect, log in on Facebook yourself, choose your Page, and tap Allow. That official Meta flow is the only connection method.</p>
          </div>
          <div className="owner-card">
            <h3>3. Test in the sandbox</h3>
            <p>Try the sales chat on your own products, hear the receptionist script, and preview marketing drafts — nothing goes live until you switch it on.</p>
          </div>
          <div className="owner-card">
            <h3>4. Approve the big things</h3>
            <p>The agent replies, takes orders and sends reports on its own. Posts, emails, refunds and ad spend are prepared as drafts — you approve each one.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Your Page, now Agentic.</h2>
        <p className="section-sub" style={{ maxWidth: 640 }}>
          An AI agent that answers messages, takes orders, and grows your Page — trained only on your shop.
        </p>
        <div className="owner-card" style={{ maxWidth: 720 }}>
          <div className="fp-benefit-row"><span className="benefit-mark" aria-hidden="true">—</span><span>Answers every message in under a minute, day and night, in your shop&apos;s voice.</span></div>
          <div className="fp-benefit-row"><span className="benefit-mark" aria-hidden="true">—</span><span>Takes tap-first COD orders from your own catalogue and confirms each one.</span></div>
          <div className="fp-benefit-row"><span className="benefit-mark" aria-hidden="true">—</span><span>Prepares posts, updates and a daily report — you approve the big things before anything goes out.</span></div>
          <p style={{ margin: "14px 0 0" }}>
            <Link className="btn btn-primary" href="/owner/agent">Meet your Page Agent</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Services for your Page</h2>
        <p className="section-sub">Switch each one on or off per Page, from your dashboard.</p>
        <div className="owner-grid">
          {DEMO_SERVICES.map((s) => (
            <div className="owner-card" key={s.id}>
              <h3>{s.name}</h3>
              <p>{s.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 48 }}>
        <h2 className="section-title">Your agent, your rules</h2>
        <p className="section-sub" style={{ maxWidth: 640 }}>
          Edit your catalogue, prices, tone and replies yourself — changes apply
          instantly. Your Page data stays private to your Page.
        </p>
        <p>
          <Link href="/owner/login">Sign in to your dashboard →</Link>
        </p>
      </section>
    </div>
  );
}
