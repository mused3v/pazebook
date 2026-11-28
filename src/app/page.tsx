import Link from "next/link";
import MonitoringPanel from "@/components/MonitoringPanel";
import { ProductCard } from "@/components/ProductCard";
import { DEMO_PAGES, demoDashboard } from "@/lib/platform";
import { pageBySlug, pages, products, taka } from "@/lib/data";

const JOBS: { name: string; line: string }[] = [
  { name: "Sales Agent", line: "Answers Messenger chats, shows your products and takes tap-first COD orders." },
  { name: "AI Receptionist", line: "Greets customers, answers common questions and books requests — even after hours." },
  { name: "Delivery Manager", line: "Prepares courier bookings, sends tracking updates and chases failed deliveries." },
  { name: "Marketing Assistant", line: "Drafts posts, captions and offers from your real catalogue — you approve before anything posts." },
  { name: "Mail & Support", line: "Sorts customer problems and drafts replies. Refunds always wait for your approval." },
  { name: "Daily Reports", line: "A plain summary every day: sales, unanswered questions and everything your agent did." },
];

const START_STEPS = ["Connect your Page", "Teach your agent", "Choose its jobs", "Test in the sandbox", "Go live"];

export default function HomePage() {
  const shop = DEMO_PAGES[0]; // Style Mart BD — the platform's own sample shop
  const dash = demoDashboard(shop);
  const firstOrder = dash.orders[0];
  const verifiedPages = pages.filter((p) => p.tier === "Trusted" || p.tier === "Verified").slice(0, 4);
  const scannerPage = pageBySlug("gadget-zone-bd") || pages[0];
  const preview = [...products].sort((a, b) => b.ordersCompleted - a.ordersCompleted).slice(0, 4);

  return (
    <>
      {/* Hero — the Page Agent is the product now. Badge, promise, two
          actions, and floating agent-work cards from the sample shop. */}
      <section className="hero-mkt">
        <div className="wrap hero-mkt-inner">
          <p className="hero-badge">
            <span aria-hidden="true">✦</span> AI Page Agent · Monitored by you
          </p>
          <h1 className="hero-title">
            Your Facebook Page, run by an AI agent
            <span className="hero-title-accent"> you can watch.</span>
          </h1>
          <p className="hero-sub">
            One assistant for your whole Page — it answers messages, takes orders, confirms COD,
            sends delivery updates, drafts posts and writes your daily report. You monitor
            everything it does, and approve anything big.
          </p>
          <div className="hero-cta-row hero-cta-main">
            <Link href="/get-started" className="btn btn-primary">Get AI Agentic Workflow</Link>
            <Link href="#monitoring" className="btn btn-outline">See it work</Link>
          </div>
          <div className="trust-row">
            <span className="avatar-stack" aria-hidden="true">
              {verifiedPages.map((p, i) => (
                <span key={p.slug} className={`avatar-dot avatar-t${i + 1}`}>{p.name.charAt(0)}</span>
              ))}
            </span>
            <span>One agent per Page — taught on your catalogue, your tone, your rules</span>
          </div>

          <p className="approval-chip">
            <Link href="#monitoring">✎ Post draft waiting for your approval — review it ↓</Link>
          </p>

          {/* Floating agent-work cards — the sample shop's own numbers */}
          <div className="hero-cards">
            <div className="mini-card">
              <span className="mini-score">{dash.messagesAnswered}</span>
              <span className="mini-body">
                <span className="mini-title">Messages answered today</span>
                <span className="mini-sub">{shop.name} · first reply in {dash.responseTime}</span>
              </span>
            </div>
            <div className="mini-card mini-trust">
              <span className="mini-check" aria-hidden="true">✓</span>
              <span className="mini-body">
                <span className="mini-title">Order {firstOrder.id} confirmed</span>
                <span className="mini-sub">{firstOrder.product} · {taka(firstOrder.total)} · Cash on Delivery</span>
              </span>
            </div>
            <div className="mini-card mini-order">
              <span className="mini-score">{taka(dash.revenueToday)}</span>
              <span className="mini-body">
                <span className="mini-title">Revenue today</span>
                <span className="mini-sub">{dash.ordersToday} orders · {dash.pendingDeliveries} deliveries on the way</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* The agent's jobs — one assistant, not six separate tools */}
      <section className="section band-white">
        <div className="wrap">
          <p className="eyebrow">One agent, every job</p>
          <h2 className="section-title">The agent&apos;s jobs</h2>
          <p className="section-sub">Taught once on your shop, then switched on job by job — per Page.</p>
          <div className="owner-grid">
            {JOBS.map((j) => (
              <div className="owner-card" key={j.name}>
                <h3>{j.name}</h3>
                <p>{j.line}</p>
                <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span className="pill pill-shipped">In your dashboard</span>
                  <Link href="/for-pages">See the service →</Link>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Monitoring — the core differentiator */}
      <section className="section" id="monitoring">
        <div className="wrap">
          <p className="eyebrow">Monitoring</p>
          <h2 className="section-title">You monitor everything</h2>
          <p className="section-sub" style={{ maxWidth: 680 }}>
            Your agent acts. You watch, approve, pause — anytime. Posts, emails, refunds and
            ad spend are prepared by the agent and wait here until you say yes.
          </p>
          <MonitoringPanel />
          <p style={{ color: "var(--ink-soft)", maxWidth: 680, marginBottom: 0 }}>
            That is the rule everywhere on Pazebook: <strong>the agent prepares; the owner approves.</strong>{" "}
            Questions the agent cannot answer are flagged for you — never guessed at.
          </p>
        </div>
      </section>

      {/* How it starts — the 5 onboarding steps */}
      <section className="section band-white">
        <div className="wrap">
          <p className="eyebrow">Getting started</p>
          <h2 className="section-title">Live in five steps</h2>
          <ol className="stepper" aria-label="Page Agent setup steps">
            {START_STEPS.map((label, i) => (
              <li key={label} className={`stepper-step ${i === 0 ? "stepper-active" : "stepper-todo"}`}>
                <span className="stepper-dot">{i + 1}</span>
                <span className="stepper-label">{label}</span>
              </li>
            ))}
          </ol>
          <p style={{ marginBottom: 0 }}>
            <Link href="/get-started" className="btn btn-primary">Start step 1 — apply for your agent</Link>
          </p>
        </div>
      </section>

      {/* Pricing teaser — same honest posture as /premium */}
      <section className="section">
        <div className="wrap">
          <div className="band-inset" style={{ marginTop: 0 }}>
            <p className="eyebrow">Pricing</p>
            <h2 className="section-title">Start free. Agent plans, priced openly.</h2>
            <p className="section-sub" style={{ maxWidth: 660 }}>
              Safety is not for sale: Protected Payment and Trust Scores stay free for every
              eligible order when they launch. Page Agent plan pricing will be published
              before launch — never a surprise.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link href="/premium" className="btn btn-outline">See Free vs Premium</Link>
            </p>
          </div>
        </div>
      </section>

      {/* Roadmap — scanner, escrow and discovery are next, not the lead */}
      <section className="section band-white">
        <div className="wrap">
          <p className="eyebrow">Roadmap</p>
          <h2 className="section-title">Coming next to Pazebook</h2>
          <p className="section-sub">Built on top of the agent — in this order.</p>
          <div className="owner-grid">
            <div className="owner-card">
              <h3>Page Scanner &amp; Trust Score</h3>
              <p>Scan any Facebook Page and see its Trust Score — behaviour, transparency and red flags, in one report.</p>
              <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span className="pill pill-pending">Next module</span>
                <Link href={`/page/${scannerPage.slug}`}>Preview a Page profile →</Link>
              </p>
            </div>
            <div className="owner-card">
              <h3>Protected Payment</h3>
              <p>Escrow for Page orders, held by a licensed payment partner — the seller is paid only after delivery is confirmed.</p>
              <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span className="pill pill-pending">Next module</span>
                <Link href="/escrow">Preview how it works →</Link>
              </p>
            </div>
            <div className="owner-card">
              <h3>Product Discovery &amp; Search</h3>
              <p>Search products across Pages and compare delivered prices, offers and Trust Scores before you buy.</p>
              <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span className="pill pill-pending">Next module</span>
                <Link href="/search">Preview search →</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Marketplace preview — discovery exists, it is just not the lead */}
      <section className="section" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <p className="eyebrow">Marketplace preview</p>
          <h2 className="section-title">Products from Pages, today</h2>
          <p className="section-sub">Prices include delivery — the total is what you pay.</p>
          <div className="card-grid">
            {preview.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <p style={{ marginBottom: 0 }}>
            <Link href="/search">Search all products →</Link>
          </p>
        </div>
      </section>
    </>
  );
}
