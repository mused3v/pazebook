import Link from "next/link";
import StartAgentLink from "@/components/StartAgentLink";
import { DEMO_PAGES, DEMO_SERVICES, demoDashboard } from "@/lib/platform";
import { pages, taka } from "@/lib/data";

export const metadata = {
  title: "Services — every service your Page needs, one agent | Pazebook",
  description:
    "Sales, reception, delivery, marketing, mail and daily reports — one Page Agent does the daily work of your Facebook Page. You monitor everything and approve every post, email and refund.",
};

export default function ForPages() {
  const shop = DEMO_PAGES[0]; // Style Mart BD — the platform's own sample shop
  const dash = demoDashboard(shop);
  const firstOrder = dash.orders[0];
  const showcase = pages.filter((p) => p.tier === "Trusted").slice(0, 2); // Gadget Zone BD, Chaya Handicrafts

  return (
    <div className="for-pages">
      {/* Hero: gradient + dots, pill badge, big headline, dual CTA, trust row,
          floating cards from the platform's own sample-shop data. */}
      <section className="hero-agency">
        <div className="wrap hero-agency-inner">
          <p className="hero-eyebrow">• Services · One Page Agent</p>
          <h1 className="display" style={{ fontSize: "clamp(40px, 6.6vw, 84px)", margin: "18px auto 0", maxWidth: 900 }}>
            Every service your Page needs, <span style={{ color: "var(--accent-soft)" }}>one agent.</span>
          </h1>
          <p className="serif-sub">
            Sales, reception, delivery, marketing, mail and reports — one assistant does the
            daily work of your Page, trained only on your shop. Connect the official way,
            test each service in a sandbox first, then switch it on and watch it work.
          </p>
          <div className="hero-cta-row hero-cta-main">
            <StartAgentLink className="btn btn-navy" />
            <Link className="btn btn-outline" style={{ borderRadius: 999 }} href="/premium">See pricing</Link>
          </div>
          <div className="trust-row">
            <span className="avatar-stack" aria-hidden="true">
              {showcase.map((p, i) => (
                <span key={p.slug} className={`avatar-dot avatar-t${i + 1}`}>{p.name.charAt(0)}</span>
              ))}
              <span className="avatar-dot avatar-t3">{shop.name.charAt(0)}</span>
            </span>
            <span>Facebook Page shops, checked and scored one by one</span>
          </div>

          <div className="hero-cards">
            <div className="mini-card">
              <span className="mini-check" aria-hidden="true">✓</span>
              <span className="mini-body">
                <span className="mini-title">Order confirmed · COD</span>
                <span className="mini-sub">{firstOrder.product} · {taka(firstOrder.total)} · order {firstOrder.id}</span>
              </span>
            </div>
            <div className="mini-card">
              <span className="mini-score">{dash.messagesAnswered}</span>
              <span className="mini-body">
                <span className="mini-title">Messages answered today</span>
                <span className="mini-sub">{shop.name} · first reply in {dash.responseTime}</span>
              </span>
            </div>
            <div className="mini-card">
              <span className="mini-score">{taka(dash.revenueToday)}</span>
              <span className="mini-body">
                <span className="mini-title">Revenue today</span>
                <span className="mini-sub">{dash.ordersToday} orders · {dash.pendingDeliveries} deliveries on the way</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap">
        <section className="section">
          <p className="eyebrow">How it works</p>
          <h2 className="section-title">Set up in four steps</h2>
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
      </div>

      <section className="section band-white">
        <div className="wrap">
          <p className="eyebrow">Page Agent</p>
          <h2 className="section-title">An agent that works like your best staff</h2>
          <p className="section-sub" style={{ maxWidth: 640 }}>
            An AI agent that answers messages, takes orders, and grows your Page — trained only on your shop.
          </p>
          <div className="owner-card" style={{ maxWidth: 720 }}>
            <div className="fp-benefit-row"><span className="benefit-mark" aria-hidden="true">—</span><span>Answers every message in under a minute, day and night, in your shop&apos;s voice.</span></div>
            <div className="fp-benefit-row"><span className="benefit-mark" aria-hidden="true">—</span><span>Takes tap-first COD orders from your own catalogue and confirms each one.</span></div>
            <div className="fp-benefit-row"><span className="benefit-mark" aria-hidden="true">—</span><span>Prepares posts, updates and a daily report — you approve the big things before anything goes out.</span></div>
            <p style={{ margin: "14px 0 0" }}>
              <StartAgentLink className="btn btn-primary">Meet your Page Agent</StartAgentLink>
            </p>
          </div>
        </div>
      </section>

      <div className="wrap">
        <section className="section">
          <p className="eyebrow">Services</p>
          <h2 className="section-title">One agent, six services</h2>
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

        {/* Shops already listed — their own catalogue facts, no invented quotes */}
        <section className="section">
          <p className="eyebrow">On Pazebook</p>
          <h2 className="section-title">Pages already listed here</h2>
          <div className="owner-grid">
            {showcase.map((p) => (
              <div className="owner-card" key={p.slug}>
                <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
                  <span className="page-avatar">{p.name.charAt(0)}</span>
                  <div>
                    <Link href={`/page/${p.slug}`} style={{ color: "var(--ink)", fontWeight: 700 }}>{p.name}</Link>
                    <div style={{ color: "var(--ink-soft)", fontSize: 14 }}>{p.district} · since {p.createdDate}</div>
                  </div>
                </div>
                <p>
                  Trust Score {p.trustScore} · {p.ordersCompleted.toLocaleString()} completed orders ·
                  replies in {p.responseTimeLabel} · {p.onTimePct}% on-time delivery.
                </p>
                <p style={{ margin: 0 }}>
                  <Link href={`/page/${p.slug}`}>See the Page profile →</Link>
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="section" style={{ paddingBottom: 48 }}>
          <p className="eyebrow">Your rules</p>
          <h2 className="section-title">Your agent, your rules</h2>
          <p className="section-sub" style={{ maxWidth: 640 }}>
            Edit your catalogue, prices, tone and replies yourself — changes apply
            instantly. Your Page data stays private to your Page.
          </p>
          <p>
            <StartAgentLink>Start your Page Agent →</StartAgentLink>
          </p>
        </section>
      </div>
    </div>
  );
}
