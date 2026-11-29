import Link from "next/link";
import StartAgentLink from "@/components/StartAgentLink";
import RotatingWord from "@/components/RotatingWord";
import SandboxChat from "@/components/SandboxChat";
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
  const scannerPage = pageBySlug("gadget-zone-bd") || pages[0];
  const preview = [...products].sort((a, b) => b.ordersCompleted - a.ordersCompleted).slice(0, 4);

  return (
    <>
      {/* Hero — one bold element: the display headline. "We're your
          partners in ___" with the last word rotating through the
          agent's real jobs. Everything around it stays quiet. */}
      <section className="hero-agency">
        <div className="wrap hero-agency-inner">
          <p className="hero-eyebrow">• For Facebook Page owners — working worldwide</p>
          <h1 className="display hero-display">
            <span className="line-1">We&apos;re your partners in</span>
            <span className="accent-line"><RotatingWord /></span>
          </h1>
          <p className="serif-sub">
            One AI Page Agent does the daily work of your Facebook Page — trained only on
            your shop, connected the official way. You watch everything from your
            dashboard, and approve anything big.
          </p>
          <div className="hero-cta-row hero-cta-main">
            <StartAgentLink className="btn btn-navy" />
            <Link href="/for-pages" className="btn btn-outline" style={{ borderRadius: 999 }}>See the services</Link>
          </div>

          {/* Quiet proof strip — the sample shop's own numbers */}
          <div className="hero-proof">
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

      {/* The agent's jobs — one assistant, not six separate tools.
          Agency-style hairline list: name, one line, one way in. */}
      <section className="section band-white">
        <div className="wrap">
          <p className="eyebrow">One agent, every job</p>
          <h2 className="section-title">The agent&apos;s jobs</h2>
          <p className="section-sub">Taught once on your shop, then switched on job by job — per Page.</p>
          <div className="agency-list">
            {JOBS.map((j, i) => (
              <Link key={j.name} href="/for-pages" className="agency-row">
                <span className="agency-idx">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="agency-name">{j.name}</span>
                  <span className="agency-line" style={{ display: "block" }}>{j.line}</span>
                </span>
                <span className="agency-arrow">See the service →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Live demonstration — visitors talk to the sample shop's agent
          themselves. This is a product demo, not monitoring: no owner
          data, just the agent doing its sales job in the open. */}
      <section className="section">
        <div className="wrap">
          <p className="eyebrow">Demonstration</p>
          <h2 className="section-title">Try the agent yourself</h2>
          <p className="section-sub" style={{ maxWidth: 680 }}>
            This is our sample shop, Style Mart BD, with its Page Agent switched on.
            Tap like a customer — pick a product, choose size and quantity, confirm a
            cash-on-delivery order. Your own agent learns <em>your</em> catalogue,
            your tone and your delivery charges the same way.
          </p>
          <div className="gs-grid" style={{ marginTop: 18 }}>
            <div className="owner-card chat-card">
              <SandboxChat page={shop} localOnly />
            </div>
            <div>
              <div className="gs-steps">
                <div className="gs-step"><span className="gs-num">1</span><div><strong>Tap, don&apos;t type</strong><p>Customers tap products and options — the only typing is name, phone and address at the end.</p></div></div>
                <div className="gs-step"><span className="gs-num">2</span><div><strong>Real totals</strong><p>Price × quantity + your delivery charge, confirmed before the order is placed — no invented numbers.</p></div></div>
                <div className="gs-step"><span className="gs-num">3</span><div><strong>Yours is trained on you</strong><p>This demo runs the sample shop. A live agent answers only from its owner&apos;s catalogue and rules, and hands hard questions to the owner.</p></div></div>
              </div>
              <p style={{ marginTop: 18 }}>
                <StartAgentLink className="btn btn-navy">Start your Page Agent</StartAgentLink>
              </p>
            </div>
          </div>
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
            <StartAgentLink className="btn btn-primary">Start step 1 — set up your Page</StartAgentLink>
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
