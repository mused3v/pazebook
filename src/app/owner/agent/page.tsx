"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AGENT_UNANSWERED, createPage, demoDashboard, connectPage, fetchPage, fetchPages, getToken, patchPageConfig, type PPage, type PProduct,
} from "@/lib/platform";
import SandboxChat from "@/components/SandboxChat";
import OwnerTabs from "@/components/OwnerTabs";
import OwnerNavIcon from "@/components/OwnerNavIcon";

const money = (n: number) => `BDT ${Number(n).toLocaleString("en-IN")}`;

const CAPABILITIES: { id: string; name: string; blurb: string }[] = [
  { id: "answer", name: "Answer messages", blurb: "Reply to customer messages instantly, in your shop's voice." },
  { id: "orders", name: "Take orders", blurb: "Tap-first ordering from your catalogue — customers only type delivery info." },
  { id: "cod", name: "Confirm COD", blurb: "Confirm every cash-on-delivery order before it is packed." },
  { id: "delivery", name: "Delivery updates", blurb: "Send tracking and delivery status updates to buyers." },
  { id: "posts", name: "Suggest posts", blurb: "Prepare post ideas and captions as drafts for your approval." },
  { id: "report", name: "Daily report", blurb: "A short sales and stock report to you every day." },
];

const UNANSWERED = AGENT_UNANSWERED;

type StepKey = "connect" | "teach" | "choose" | "test" | "live";
type TaughtAnswer = { Question: string; Answer: string; Topic?: string };

const TOPIC_LABELS: Record<string, string> = { hello: "Greetings", products: "Products", delivery: "Delivery", offers: "Offers & rules", tricks: "Tricky customers", voice: "Voice", general: "General" };

/** Ready-made situations per lesson — the owner taps one, edits it into
 *  their own words, and adds it. Customers have many ways to ask (and to
 *  trick); the owner teaches the safe answer once, per situation. */
const SITUATION_TEMPLATES: Record<string, { q: string; a: string }[]> = {
  hello: [
    { q: "Assalamu Alaikum", a: "Wa Alaikum Assalam! Shagotom. Kon product ta dekhte chan? Tap korun." },
    { q: "Hi", a: "Hello! Shagotom. Product dekhte tap korun — order o ekhanei hobe." },
  ],
  products: [
    { q: "Eta ki original?", a: "Ji, 100% original. Delivery r somoy check kore taka diben." },
    { q: "Onno colour ache?", a: "Order er somoy colour select korte parben — ja stock e ache tai dekhano hobe." },
    { q: "Stock ache?", a: "Ha, stock ache. Order korlei confirm hoye jabe." },
  ],
  delivery: [
    { q: "Ajkei delivery hobe?", a: "Dhaka r vitore order er time onujayi same day / next day hoy. Order er por amra janiye dibo." },
    { q: "Office e delivery hobe?", a: "Ji, address e office er nam likhe dilei hobe." },
  ],
  offers: [
    { q: "Last price koto?", a: "Eta e last price — er niche amader pokkhe dewa somvob na. Quality niye nishchinto thakun." },
    { q: "Student discount ache?", a: "Alada student discount nei, tobe sobar jonno ek e fair price rakhi." },
  ],
  tricks: [
    { q: "Ami bKash e taka pathiyechi", a: "Dhonnobad! Apnar bKash number er last 4 digit ar transaction ID ta din — check kore order confirm kore dicchi. ID chara amra payment confirm korte pari na." },
    { q: "Free delivery den", a: "Dukkhito, delivery charge sobar jonno ek e. Boro order e free delivery r offer thakle seta order er somoy e dekhte paben." },
    { q: "Age product pathan, taka pore dibo", a: "Amader niyom cash on delivery — product hate peye check kore taka diben. Age taka o dite hobe na, pore dewar o sujog nei." },
    { q: "Onno dokane aro kom e pawa jay", a: "Hote pare. Amra quality ar sothik product er nishchoyota dei — delivery r somoy check kore taka dewar sujog o ache." },
    { q: "Ami regular customer, aro discount den", a: "Apni amader kache special — tai sorbochcho jeta dewar seta e bolechi. Er beshi gele amader loss hoye jay." },
    { q: "Product nosto chilo, taka ferot den", a: "Khub dukkhito. Product er ekta photo pathan — dekhe return policy onujayi bebostha nibo." },
    { q: "Order cancel kore den", a: "Thik ache, note kore rakhlam. Parcel ber hoye gele delivery man ke bollei hobe, neya hobe na." },
  ],
  voice: [
    { q: "Tumi ki robot?", a: "Ami ei shop er assistant. Product, price ar order e help kori — boro kono bishoy hole seller nije kotha bolben." },
  ],
  general: [
    { q: "Shop kokhon khola?", a: "Amra sokal 9ta theke raat 10ta porjonto order nei. Message jekono somoy dite paren." },
    { q: "Home delivery hobe?", a: "Ji, sara deshe home delivery hoy." },
  ],
};

const STEP_ORDER: StepKey[] = ["connect", "teach", "choose", "test", "live"];
const STEP_TITLES: Record<StepKey, string> = { connect: "Connect", teach: "Teach", choose: "Choose jobs", test: "Test", live: "Go Live" };
const STEP_SUBS: Record<StepKey, string> = { connect: "Link your Page", teach: "Products, delivery, voice", choose: "What it may do", test: "Play buyer first", live: "Turn it on" };

/** "Teach a situation" — the same add-a-Q&A block inside every lesson.
 *  Answers are tagged with the lesson's topic; the agent matches them by
 *  the customer's words, exactly like the general taught answers. */
function SituationTeach({ topic, hint, examples, onChange, suggestions }: {
  topic: string; hint: string; examples: TaughtAnswer[];
  onChange: (next: TaughtAnswer[]) => void;
  suggestions: { q: string; a: string }[];
}) {
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const mine = examples.map((e, i) => ({ e, i })).filter(({ e }) => (e.Topic || "general") === topic);
  const unused = suggestions.filter((s) => !examples.some((e) => e.Question === s.q));
  return (
    <div className="sit-teach">
      <h5 className="sit-title">Teach a situation</h5>
      <p className="prod-hint" style={{ marginTop: 0 }}>{hint}</p>
      {mine.map(({ e, i }) => (
        <div className="ex-row" key={i}>
          <div className="dash-row-main">
            <div className="dash-row-title" style={{ fontWeight: 500 }}>{e.Question}</div>
            <div className="dash-row-sub">{e.Answer}</div>
          </div>
          <button type="button" className="prod-del" aria-label="Remove answer" onClick={() => onChange(examples.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      {unused.length > 0 && (
        <div className="sit-suggest">
          <span className="pv-label">Ready lessons — tap one, make it your words, add:</span>
          <div className="pv-chips">
            {unused.map((s) => (
              <button key={s.q} type="button" className="sit-chip" onClick={() => { setQ(s.q); setA(s.a); }}>{s.q}</button>
            ))}
          </div>
        </div>
      )}
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
        <input className="owner-input" value={q} placeholder="Customer says or asks…" aria-label="Situation question" onChange={(e) => setQ(e.target.value)} />
        <input className="owner-input" value={a} placeholder="Your Agent answers…" aria-label="Situation answer" onChange={(e) => setA(e.target.value)} />
        <p style={{ margin: 0 }}>
          <button type="button" className="btn btn-outline btn-sm" disabled={!q.trim() || !a.trim()}
            onClick={() => { onChange([...examples, { Question: q.trim(), Answer: a.trim(), Topic: topic }]); setQ(""); setA(""); }}>
            + Add this situation
          </button>
        </p>
      </div>
    </div>
  );
}

/** The customer's phone, in miniature — every Teach lesson shows one so
 *  the owner sees exactly what a buyer will see while they teach. */
function PhonePreview({ pageName, children }: { pageName: string; children: React.ReactNode }) {
  return (
    <div className="pv" aria-label="What your customer sees">
      <div className="pv-head"><span>{pageName}</span><span className="pv-tag">Customer view</span></div>
      <div className="pv-body">{children}</div>
    </div>
  );
}

/** Standalone add-a-Page form for an account with no Pages yet —
 *  on success the page list is refetched by reloading the setup. */
function AddFirstPageForm() {
  const [form, setForm] = useState({ pageName: "", pageUrl: "", category: "Fashion" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const r = await createPage(form);
    setBusy(false);
    if (!r?.page) { setMsg("Could not add the Page — check the name and link, then try again."); return; }
    window.location.reload();
  }
  return (
    <form className="owner-card" onSubmit={submit}>
      <h3 style={{ marginTop: 0 }}>Add your Facebook Page</h3>
      <div style={{ display: "grid", gap: 10 }}>
        <label className="owner-field-label">Page name
          <input className="owner-input" value={form.pageName} onChange={(e) => setForm({ ...form, pageName: e.target.value })} required placeholder="e.g. Style Mart BD" />
        </label>
        <label className="owner-field-label">Page link
          <input className="owner-input" value={form.pageUrl} onChange={(e) => setForm({ ...form, pageUrl: e.target.value })} required placeholder="facebook.com/yourpage" inputMode="url" />
        </label>
        <label className="owner-field-label">Category
          <select className="owner-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {["Fashion", "Home & Living", "Gadgets", "Food", "Beauty", "Services", "Other"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>
      {msg && <p className="owner-error">{msg}</p>}
      <p style={{ marginBottom: 0 }}><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Adding…" : "Add Page & start setup"}</button></p>
    </form>
  );
}

export default function PageAgentSetup() {
  const router = useRouter();
  const [pages, setPages] = useState<PPage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [live, setLive] = useState(false);
  const [pageId, setPageId] = useState("demo-fashion");
  const [done, setDone] = useState<Record<StepKey, boolean>>({ connect: false, teach: false, choose: false, test: false, live: false });
  const [caps, setCaps] = useState<Record<string, boolean>>({ answer: true, orders: false, cod: false, delivery: false, posts: false, report: false });
  const [bkashRule, setBkashRule] = useState("");
  const [teachSaved, setTeachSaved] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [teachMsg, setTeachMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"off" | "active" | "paused">("off");
  const [showSetup, setShowSetup] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ pageName: "", pageUrl: "", category: "Fashion" });
  const [addMsg, setAddMsg] = useState("");
  const [adding, setAdding] = useState(false);
  // Teach-step local copies of the catalogue and Q&A examples — edited
  // here, saved to the backend with the rest of the teach settings.
  const [products, setProducts] = useState<PProduct[]>([]);
  const [examples, setExamples] = useState<TaughtAnswer[]>([]);
  const [newProd, setNewProd] = useState({ Name: "", Price: "", Stock: "10" });
  const [newEx, setNewEx] = useState({ Question: "", Answer: "" });
  // Teach step: one lesson open at a time; test step: starter-question sends.
  const [openLesson, setOpenLesson] = useState("sell");
  const [testSend, setTestSend] = useState<{ text: string; nonce: number } | null>(null);
  const testNonce = useRef(0);
  // Setup shell: one step on screen at a time, chosen from the side rail.
  const [activeStep, setActiveStep] = useState<StepKey>("connect");
  const stepInit = useRef(false);
  // Dirty-guard: snapshot of the Teach fields as last loaded/saved; the
  // Page switcher warns instead of silently discarding unsaved edits.
  const [teachSnapshot, setTeachSnapshot] = useState("");
  function teachKeyNow(cfg: PPage["config"], rule: string, prods: PProduct[], exs: { Question: string; Answer: string }[]) {
    return JSON.stringify({ welcome: cfg.welcome, deliveryInside: cfg.deliveryInside, deliveryOutside: cfg.deliveryOutside, bkashRule: rule, tone: cfg.tone, deliveryEtaInside: cfg.deliveryEtaInside, deliveryEtaOutside: cfg.deliveryEtaOutside, advanceOutside: cfg.advanceOutside, freeDeliveryAbove: cfg.freeDeliveryAbove, minOrder: cfg.minOrder, discountAllowed: cfg.discountAllowed, maxDiscountPct: cfg.maxDiscountPct, negotiationStyle: cfg.negotiationStyle, returnPolicy: cfg.returnPolicy, replyLength: cfg.replyLength, emojiUse: cfg.emojiUse, products: prods, examples: exs });
  }

  const page = pages.find((p) => p.id === pageId) || pages[0];
  const dash = useMemo(() => (page ? demoDashboard(page) : null), [page]);

  // Switching Page re-loads that Page's catalogue and examples into the
  // teach editors (keyed on the Page id only, so saving never wipes edits).
  const currentPageId = page?.id;
  useEffect(() => {
    if (!currentPageId) return;
    const src = pages.find((p) => p.id === currentPageId);
    if (src) { setProducts(src.products); setExamples(src.examples); setBkashRule(src.config.bkashRule || ""); setTeachSnapshot(teachKeyNow(src.config, src.config.bkashRule || "", src.products, src.examples)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPageId]);

  /** Apply one page's backend config as the page state (survives reload when live). */
  function applyLivePage(p: PPage) {
    setPages((ps) => { const known = ps.some((x) => x.id === p.id); return known ? ps.map((x) => (x.id === p.id ? p : x)) : [...ps, p]; });
    setProducts(p.products); setExamples(p.examples);
    setBkashRule(p.config.bkashRule || "");
    if (p.config.agentCapabilities) setCaps(p.config.agentCapabilities);
    if (p.config.agentStatus) setStatus(p.config.agentStatus);
    setDone((d) => ({ ...d, connect: p.connectState === "demo-connected", live: (p.config.agentStatus || "off") !== "off" }));
  }

  useEffect(() => {
    if (!getToken()) { router.push("/owner/login"); return; }
    if (new URLSearchParams(window.location.search).get("welcome") === "1") setWelcome(true);
    if (new URLSearchParams(window.location.search).get("add") === "1") setShowAdd(true);
    (async () => {
      const r = await fetchPages();
      setPages(r.pages); setLive(r.live); setLoaded(true);
      // An applicant's page is not the default sample page — select theirs.
      if (r.pages.length && !r.pages.some((p) => p.id === pageId)) setPageId(r.pages[0].id);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  // Switching page: re-read that page's persisted config from the API when live.
  useEffect(() => {
    if (!live) return;
    (async () => { const one = await fetchPage(pageId); if (one.live) applyLivePage(one.page); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId, live]);

  // Land on the first step that still needs doing, once, after load.
  // (Must stay with the other hooks, above the early returns below.)
  useEffect(() => {
    if (!loaded || stepInit.current) return;
    stepInit.current = true;
    setActiveStep(!done.connect ? "connect" : !done.teach ? "teach" : !done.choose ? "choose" : !done.test ? "test" : "live");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  if (!loaded) return <div className="wrap"><section className="section">Loading…</section></div>;
  if (pages.length === 0) {
    return (
      <div className="wrap owner-shell">
        <section className="section owner-section">
          <div className="page-head-x"><h1>Your Page, now Agentic.</h1><p>No Page is attached to your account yet.</p></div>
          <AddFirstPageForm />
        </section>
      </div>
    );
  }
  if (!page || !dash) return <div className="wrap"><section className="section">Loading…</section></div>;

  const completed = Object.values(done).filter(Boolean).length;
  const stepIdx = STEP_ORDER.indexOf(activeStep);
  const prevStep = stepIdx > 0 ? STEP_ORDER[stepIdx - 1] : null;
  const nextStep = stepIdx < STEP_ORDER.length - 1 ? STEP_ORDER[stepIdx + 1] : null;
  const pct = Math.round((completed / 5) * 100);
  const chosenCaps = CAPABILITIES.filter((c) => caps[c.id]);

  function updateConfig(patch: Partial<PPage["config"]>) {
    setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, config: { ...p.config, ...patch } } : p)));
  }
  function mark(key: StepKey) { setDone((d) => ({ ...d, [key]: true })); }
  const applyExamples = (next: TaughtAnswer[]) => { setExamples(next); setTeachSaved(false); };

  async function saveTeach() {
    setSaving(true);
    const cleanProducts = products.filter((x) => x.Name.trim() && x.Price > 0);
    const cleanExamples = examples.filter((x) => x.Question.trim() && x.Answer.trim());
    const patch = {
      welcome: page.config.welcome, deliveryInside: page.config.deliveryInside, deliveryOutside: page.config.deliveryOutside,
      bkashRule, tone: page.config.tone, products: cleanProducts, examples: cleanExamples,
      deliveryEtaInside: page.config.deliveryEtaInside, deliveryEtaOutside: page.config.deliveryEtaOutside,
      advanceOutside: page.config.advanceOutside, freeDeliveryAbove: page.config.freeDeliveryAbove, minOrder: page.config.minOrder,
      discountAllowed: page.config.discountAllowed, maxDiscountPct: page.config.maxDiscountPct, negotiationStyle: page.config.negotiationStyle,
      returnPolicy: page.config.returnPolicy, replyLength: page.config.replyLength, emojiUse: page.config.emojiUse,
    };
    const r = await patchPageConfig(page.id, patch);
    setSaving(false);
    if (r?.live) { applyLivePage(r.page); setTeachMsg("Saved to your Page — it survives a reload. Try it in Step 4 — delivery totals and tone use these settings."); }
    else setTeachMsg("Saved on this device only — the backend is offline, so it will not survive a reload. Try it in Step 4 — delivery totals and tone use these settings.");
    setTeachSnapshot(teachKeyNow(page.config, bkashRule, cleanProducts, cleanExamples));
    mark("teach"); setTeachSaved(true);
  }

  async function saveChoices() {
    setSaving(true);
    const r = await patchPageConfig(page.id, { agentCapabilities: caps });
    setSaving(false);
    if (r?.live) applyLivePage(r.page);
    setSaveMsg(r?.live ? "Choices saved to your Page." : "Choices saved on this device only — backend offline.");
    mark("choose");
  }

  async function connect() {
    if (live) { const r = await connectPage(page.id); if (r.live) { mark("connect"); setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, connectState: "demo-connected" as const } : p))); return; } }
    mark("connect");
  }

  async function setAgentStatus(next: "active" | "paused") {
    if (live) await patchPageConfig(page.id, { agentStatus: next });
    setStatus(next);
  }

  async function activate() {
    if (live) await patchPageConfig(page.id, { agentStatus: "active" });
    mark("live");
    setStatus("active");
    setShowSetup(false);
    // Setup done — the owner lands on this Page's dashboard.
    router.push(`/owner?page=${encodeURIComponent(page.id)}`);
  }

  /** Multi-page owners: add another Facebook Page to the same account,
   *  then set it up with the same five steps. */
  async function addPage(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true); setAddMsg("");
    const r = await createPage(addForm);
    setAdding(false);
    if (!r?.page) { setAddMsg("Could not add the Page — check the name and link, then try again."); return; }
    setPages((ps) => [...ps, r.page]);
    setPageId(r.page.id);
    setDone({ connect: false, teach: false, choose: false, test: false, live: false });
    setStatus("off");
    setShowSetup(true);
    setShowAdd(false);
    setAddForm({ pageName: "", pageUrl: "", category: "Fashion" });
  }

  const NAV = [
    { id: "home", label: "Home", href: "/owner" },
    { id: "pages", label: "Pages", href: "/owner" },
    { id: "agent", label: "Agent", href: "/owner/agent" },
    { id: "services", label: "Services", href: "/owner" },
    { id: "orders", label: "Orders", href: "/owner" },
  ];

  const lessonHead = (id: string, title: string, state: string) => (
    <button type="button" className="teach-head" onClick={() => setOpenLesson(openLesson === id ? "" : id)} aria-expanded={openLesson === id}>
      <span className="teach-head-main">
        <span className="teach-head-title">{title}</span>
        <span className="teach-head-state">{state}</span>
      </span>
      <span className="teach-chev" aria-hidden="true">{openLesson === id ? "–" : "+"}</span>
    </button>
  );

  const starters = [
    ...(products[0] ? [`${products[0].Name} ache?`] : []),
    "Delivery charge koto?",
    "Discount hobe?",
    ...(examples[0] ? [examples[0].Question] : []),
  ];

  const stepHead = (n: number, key: StepKey, title: string, sub: string) => (
    <div className="step-head">
      <span className={done[key] ? "step-badge done" : "step-badge"} aria-hidden="true">{done[key] ? "✓" : n}</span>
      <div>
        <h3 style={{ margin: 0 }}>{title}</h3>
        <p style={{ margin: "2px 0 0" }}>{sub}</p>
      </div>
      {done[key] && <span className="pill pill-confirmed" style={{ marginLeft: "auto" }}>Done</span>}
    </div>
  );

  return (
    <div className="wrap owner-shell">
      <div className="owner-appbar" aria-hidden="true">
        <span className="owner-appbar-title">Page Agent</span>
        <span className="owner-appbar-page">{page.name}</span>
      </div>

      <section className="section owner-section" style={{ paddingBottom: 24 }}>
        <div className="setup-title-row">
          <h1 className="setup-title">Page Agent setup</h1>
          <span className="setup-title-sub">Trained only on your shop — {page.name}</span>
        </div>
        <OwnerTabs active="agent" />
        {welcome && (
          <div className="owner-card" style={{ marginTop: 14, borderColor: "var(--brand)" }}>
            <strong>Application received.</strong>{" "}
            Your agent setup is below — connect, teach, choose and test it now. We review every application personally before your Page goes active.
          </div>
        )}
        {!welcome && page.status === "pending" && (
          <div className="owner-card" style={{ marginTop: 14 }}>
            <strong>Application under review.</strong>{" "}
            Your setup works in test mode meanwhile — we review every application personally, and your Page goes active once approved.
          </div>
        )}
        {page.status !== "rejected" && page.verified === false && (
          <div className="owner-card" style={{ marginTop: 14, borderColor: "var(--brand)" }}>
            <strong>Prove this Page is yours.</strong>{" "}
            Only the owner of a Page can add it to Pazebook. Paste this code into your Page&apos;s <strong>About</strong> box on Facebook:{" "}
            <strong style={{ fontSize: 17, letterSpacing: 1 }}>{page.verifyCode}</strong>
            <br />Only a Page admin can edit the About box, so the code proves the Page is yours. We check it, mark your Page verified, and then it can go active. You can remove the code after that.
          </div>
        )}
        {page.status === "rejected" && (
          <div className="owner-card" style={{ marginTop: 14 }}>
            <strong>Application not approved this time.</strong>{" "}
            Your Page was not activated. If you think this is a mistake, contact us and we will look again.
          </div>
        )}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
          <p style={{ margin: 0 }}><Link href="/owner">← Dashboard</Link></p>
          <label className="owner-field-label" style={{ flex: "0 1 300px" }}>
            <select className="owner-input owner-select" style={{ marginTop: 0 }} value={page.id} onChange={(e) => {
              const next = e.target.value;
              if (next !== page.id && teachSnapshot && teachSnapshot !== teachKeyNow(page.config, bkashRule, products, examples)) {
                if (!window.confirm("You have changes for this Page that are not saved yet. Switch to the other Page without saving them?")) { e.target.value = page.id; return; }
              }
              setPageId(next);
            }} aria-label="My Pages" disabled={saving}>
              {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAdd((v) => !v)}>+ Add a Page</button>
        </div>

        {showAdd && (
          <form className="owner-card" style={{ marginTop: 14 }} onSubmit={addPage}>
            <h3 style={{ marginTop: 0 }}>Add another Facebook Page</h3>
            <p>One account can run agents for many Pages — each Page gets its own catalogue, tone and rules.</p>
            <div style={{ display: "grid", gap: 10 }}>
              <label className="owner-field-label">Page name
                <input className="owner-input" value={addForm.pageName} onChange={(e) => setAddForm({ ...addForm, pageName: e.target.value })} required placeholder="e.g. Style Mart BD" />
              </label>
              <label className="owner-field-label">Page link
                <input className="owner-input" value={addForm.pageUrl} onChange={(e) => setAddForm({ ...addForm, pageUrl: e.target.value })} required placeholder="facebook.com/yourpage" inputMode="url" />
              </label>
              <label className="owner-field-label">Category
                <select className="owner-input" value={addForm.category} onChange={(e) => setAddForm({ ...addForm, category: e.target.value })}>
                  {["Fashion", "Home & Living", "Gadgets", "Food", "Beauty", "Services", "Other"].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
            </div>
            {addMsg && <p className="owner-error">{addMsg}</p>}
            <p style={{ marginBottom: 0, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="submit" className="btn btn-primary" disabled={adding}>{adding ? "Adding…" : "Add Page & set it up"}</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
            </p>
          </form>
        )}

        {status !== "off" && !showSetup ? (
          /* ---------------- Control room ---------------- */
          <>
            <div className="owner-card" style={{ marginTop: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <h3 style={{ margin: 0 }}>Your Agent is {status === "active" ? "working" : "paused"}</h3>
                <span className={status === "active" ? "pill pill-confirmed" : "pill pill-pending"}>{status === "active" ? "Active" : "Paused"}</span>
                <span style={{ marginLeft: "auto", display: "inline-flex", gap: 10, flexWrap: "wrap" }}>
                  {status === "active"
                    ? <button className="btn btn-outline btn-sm" onClick={() => setAgentStatus("paused")}>Pause agent</button>
                    : <button className="btn btn-primary btn-sm" onClick={() => setAgentStatus("active")}>Resume agent</button>}
                  <button className="btn btn-outline btn-sm" onClick={() => setShowSetup(true)}>View setup</button>
                  <Link href={`/owner?page=${encodeURIComponent(page.id)}`} className="btn btn-primary btn-sm">Open dashboard</Link>
                </span>
              </div>
              <p style={{ marginBottom: 0 }}>
                Yesterday your Agent answered <strong>{dash.messagesAnswered} messages</strong> and took{" "}
                <strong>{dash.ordersToday} orders</strong> for {page.name} — response time {dash.responseTime}.
              </p>
            </div>

            <div className="stat-grid" style={{ marginTop: 12 }}>
              <div className="stat-card">
                <div className="stat-label">Messages answered</div>
                <div className="stat-value">{dash.messagesAnswered}</div>
                <div className="stat-sub">yesterday, by your agent</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Orders taken</div>
                <div className="stat-value">{dash.ordersToday}</div>
                <div className="stat-sub">from Messenger, tap-first</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Revenue yesterday</div>
                <div className="stat-value">{money(dash.revenueToday)}</div>
                <div className="stat-sub">COD + prepaid</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Doing now</div>
                <div className="stat-value" style={{ fontSize: 17, paddingTop: 5 }}>{chosenCaps.length} jobs</div>
                <div className="stat-sub">{chosenCaps.map((c) => c.name).join(" · ") || "Answer messages"}</div>
              </div>
            </div>

            <div className="owner-grid" style={{ marginTop: 12 }}>
              <div className="owner-card">
                <h3>Recent activity</h3>
                {dash.activity.map((a, i) => (
                  <div className="dash-row" key={i}>
                    <div className="dash-row-main">
                      <div className="dash-row-title" style={{ fontWeight: 500 }}>{a.text}</div>
                      <div className="dash-row-sub">{a.time}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="owner-card">
                <h3>Questions your Agent could not answer</h3>
                <p>These were handed to you — answer once, and teach the answer in setup if it repeats.</p>
                {UNANSWERED.map((q) => (
                  <div className="alert-row" key={q}><span className="alert-dot" /><span>{q}</span></div>
                ))}
                <p style={{ marginBottom: 0 }}><Link href="/owner">Open dashboard →</Link></p>
              </div>
            </div>
            {live && <p className="dash-foot">Connected to the platform API.</p>}
          </>
        ) : (
          /* ---------------- Onboarding: 5 steps ---------------- */
          <>
            <div className="setup-strip">
              <div>
                <div className="stat-label">Agent readiness</div>
                <div className="setup-strip-line">
                  <span className="setup-strip-pct">{pct}%</span>
                  <span className="setup-strip-count">{completed} of 5 steps</span>
                </div>
              </div>
              <div className="agent-progress-track setup-strip-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Agent setup progress">
                <span className="agent-progress-fill" style={{ width: `${pct}%` }} />
              </div>
              {status !== "off" && (
                <button className="btn btn-outline" onClick={() => setShowSetup(false)}>Back to control room →</button>
              )}
            </div>

            <div className="setup-shell">
              <nav className="setup-rail" aria-label="Setup steps">
                {STEP_ORDER.map((k, i) => (
                  <button key={k} type="button" className={activeStep === k ? "setup-rail-item active" : "setup-rail-item"} onClick={() => setActiveStep(k)} aria-current={activeStep === k ? "step" : undefined}>
                    <span className={done[k] ? "step-badge done" : "step-badge"} aria-hidden="true">{done[k] ? "✓" : i + 1}</span>
                    <span className="setup-rail-text">
                      <span className="setup-rail-title">{STEP_TITLES[k]}</span>
                      <span className="setup-rail-sub">{STEP_SUBS[k]}</span>
                    </span>
                  </button>
                ))}
              </nav>
              <div className="owner-card setup-panel">

            {/* Step 1 — Connect */}
            {activeStep === "connect" && (<div className="setup-step">
              {stepHead(1, "connect", "Connect your Page", "The official Facebook connect — you log in on Facebook and tap Allow.")}
              <p>We never ask for your Facebook password or any key. You can disconnect any time.</p>
              {done.connect ? (
                <p style={{ marginBottom: 0 }}><strong>{page.name}</strong> is connected. <button className="text-link-btn" onClick={() => setDone((d) => ({ ...d, connect: false }))}>Disconnect</button></p>
              ) : (
                <button className="btn btn-primary" onClick={connect}>Connect with Facebook</button>
              )}
            </div>)}

            {/* Step 2 — Teach: small lessons with live customer views. */}
            {activeStep === "teach" && (<div className="setup-step">
              {stepHead(2, "teach", "Teach your Agent", "Small lessons, one at a time. Every lesson shows what your customer will see.")}
              <div className="teach-knows" aria-label="What your agent knows">
                <span className="knows-stat">
                  <span className="stat-label">Products</span>
                  <span className="knows-value">{products.filter((x) => x.Name.trim() && x.Price > 0).length}</span>
                </span>
                <span className="knows-stat">
                  <span className="stat-label">Delivery · in / out</span>
                  <span className="knows-value">BDT {page.config.deliveryInside} / {page.config.deliveryOutside}</span>
                </span>
                <span className="knows-stat">
                  <span className="stat-label">Taught answers</span>
                  <span className="knows-value">{examples.length}</span>
                </span>
                <span className="knows-stat">
                  <span className="stat-label">Voice</span>
                  <span className="knows-value knows-value-text">{page.config.tone === "formal" ? "Formal" : page.config.tone === "short" ? "Short & direct" : "Friendly"}</span>
                </span>
              </div>

              {/* Lesson — Say hello */}
              <div className="teach-lesson">
                {lessonHead("hello", "Say hello", page.config.welcome ? "Your welcome message is set" : "The first thing a customer sees")}
                {openLesson === "hello" && (
                  <div className="teach-body">
                    <div>
                      <label className="owner-field-label" style={{ display: "block" }}>
                        Welcome message
                        <input className="owner-input" value={page.config.welcome} onChange={(e) => { updateConfig({ welcome: e.target.value }); setTeachSaved(false); }} placeholder="e.g. Assalamu Alaikum! Welcome to my shop — tap a product to order." />
                      </label>
                      <p className="prod-hint">Write it the way you greet a customer at your shop door. Your products appear under it as tap buttons — no typing needed.</p>
                      <SituationTeach topic="hello" hint="Customers greet in many ways — teach the reply for each way, once." examples={examples} onChange={applyExamples} suggestions={SITUATION_TEMPLATES.hello} />
                    </div>
                    <PhonePreview pageName={page.name}>
                      <div className="pv-bubble">{page.config.welcome || "Your welcome message appears here…"}</div>
                      <div className="pv-chips">{(products.length ? products.slice(0, 3).map((x) => x.Name) : ["Your products"]).map((n) => <span key={n}>{n}</span>)}{products.length > 3 && <span>+{products.length - 3} more</span>}</div>
                    </PhonePreview>
                  </div>
                )}
              </div>

              {/* Lesson — What you sell */}
              <div className="teach-lesson">
                {lessonHead("sell", "What you sell", products.length ? `${products.length} product${products.length === 1 ? "" : "s"} added` : "Nothing to sell yet — add your first product")}
                {openLesson === "sell" && (
                  <div className="teach-body">
                    <div>
                      {products.length === 0 && (
                        <p style={{ marginTop: 0 }}>Add your first product — your Agent can only sell what is listed here, and it never invents a price.</p>
                      )}
                      {products.map((p, i) => (
                        <div className="prod-row" key={p.ID || i}>
                          <input className="owner-input" value={p.Name} aria-label="Product name" placeholder="Product name"
                            onChange={(e) => { setProducts((ps) => ps.map((x, j) => (j === i ? { ...x, Name: e.target.value } : x))); setTeachSaved(false); }} />
                          <input className="owner-input prod-num" type="number" min={0} value={p.Price || ""} aria-label="Price in BDT" placeholder="Price"
                            onChange={(e) => { setProducts((ps) => ps.map((x, j) => (j === i ? { ...x, Price: Number(e.target.value) || 0 } : x))); setTeachSaved(false); }} />
                          <input className="owner-input prod-num" type="number" min={0} value={p.Stock ?? ""} aria-label="Stock" placeholder="Stock"
                            onChange={(e) => { setProducts((ps) => ps.map((x, j) => (j === i ? { ...x, Stock: Number(e.target.value) || 0 } : x))); setTeachSaved(false); }} />
                          <button type="button" className="prod-del" aria-label={`Remove ${p.Name || "product"}`}
                            onClick={() => { setProducts((ps) => ps.filter((_, j) => j !== i)); setTeachSaved(false); }}>Remove</button>
                        </div>
                      ))}
                      <div className="prod-row prod-add">
                        <input className="owner-input" value={newProd.Name} placeholder="New product name" aria-label="New product name"
                          onChange={(e) => setNewProd({ ...newProd, Name: e.target.value })} />
                        <input className="owner-input prod-num" type="number" min={0} value={newProd.Price} placeholder="Price (BDT)" aria-label="New product price"
                          onChange={(e) => setNewProd({ ...newProd, Price: e.target.value })} />
                        <input className="owner-input prod-num" type="number" min={0} value={newProd.Stock} placeholder="Stock" aria-label="New product stock"
                          onChange={(e) => setNewProd({ ...newProd, Stock: e.target.value })} />
                        <button type="button" className="btn btn-outline btn-sm" disabled={!newProd.Name.trim() || !(Number(newProd.Price) > 0)}
                          onClick={() => {
                            setProducts((ps) => [...ps, { ID: `P-${Date.now().toString(36).toUpperCase()}`, Name: newProd.Name.trim(), Price: Number(newProd.Price), Size: "Standard", Color: "", Stock: Number(newProd.Stock) || 0 }]);
                            setNewProd({ Name: "", Price: "", Stock: "10" }); setTeachSaved(false);
                          }}>+ Add</button>
                      </div>
                      {(!newProd.Name.trim() || !(Number(newProd.Price) > 0)) ? (
                        <p className="prod-hint">Write the product name and its price — then Add wakes up. Name, price and stock are what your Agent quotes and checks.</p>
                      ) : (
                        <p className="prod-hint">Name, price and stock are what your Agent quotes and checks. Sizes and colours are asked at order time.</p>
                      )}
                      <SituationTeach topic="products" hint="Questions about your products that come again and again." examples={examples} onChange={applyExamples} suggestions={SITUATION_TEMPLATES.products} />
                    </div>
                    <PhonePreview pageName={page.name}>
                      {products[0] ? (
                        <>
                          <div className="pv-bubble">{`${products[0].Name}\nPrice: ${money(products[0].Price)}${products[0].OldPrice ? ` (age chilo ${money(products[0].OldPrice)})` : ""}\nStock: ${products[0].Stock}`}</div>
                          <div className="pv-chips"><span>Order Now</span><span>Other Products</span></div>
                        </>
                      ) : (
                        <div className="pv-bubble">Add a product and it appears here, exactly like this — name, price and stock.</div>
                      )}
                    </PhonePreview>
                  </div>
                )}
              </div>

              {/* Lesson — Delivery & payment */}
              <div className="teach-lesson">
                {lessonHead("delivery", "Delivery & payment", `Dhaka BDT ${page.config.deliveryInside} · outside BDT ${page.config.deliveryOutside}`)}
                {openLesson === "delivery" && (
                  <div className="teach-body">
                    <div>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <label className="owner-field-label" style={{ flex: "1 1 150px" }}>
                          Delivery — inside Dhaka (BDT)
                          <input className="owner-input" type="number" min={0} value={page.config.deliveryInside} onChange={(e) => { updateConfig({ deliveryInside: Number(e.target.value) || 0 }); setTeachSaved(false); }} />
                        </label>
                        <label className="owner-field-label" style={{ flex: "1 1 150px" }}>
                          Delivery — outside Dhaka (BDT)
                          <input className="owner-input" type="number" min={0} value={page.config.deliveryOutside} onChange={(e) => { updateConfig({ deliveryOutside: Number(e.target.value) || 0 }); setTeachSaved(false); }} />
                        </label>
                      </div>
                      <label className="owner-field-label" style={{ display: "block", marginTop: 10 }}>
                        How customers pay you
                        <input className="owner-input" placeholder="e.g. No advance inside Dhaka; BDT 200 advance by bKash for outside orders" value={bkashRule} onChange={(e) => { setBkashRule(e.target.value); setTeachSaved(false); }} />
                      </label>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
                        <label className="owner-field-label" style={{ flex: "1 1 150px" }}>
                          Delivery time — inside Dhaka
                          <input className="owner-input" value={page.config.deliveryEtaInside || ""} placeholder="e.g. Same day" onChange={(e) => { updateConfig({ deliveryEtaInside: e.target.value }); setTeachSaved(false); }} />
                        </label>
                        <label className="owner-field-label" style={{ flex: "1 1 150px" }}>
                          Delivery time — outside Dhaka
                          <input className="owner-input" value={page.config.deliveryEtaOutside || ""} placeholder="e.g. 2–3 days" onChange={(e) => { updateConfig({ deliveryEtaOutside: e.target.value }); setTeachSaved(false); }} />
                        </label>
                      </div>
                      <label className="owner-field-label" style={{ display: "block", marginTop: 10 }}>
                        Advance for outside-Dhaka orders (BDT, 0 = none)
                        <input className="owner-input" type="number" min={0} value={page.config.advanceOutside ?? 0} onChange={(e) => { updateConfig({ advanceOutside: Number(e.target.value) || 0 }); setTeachSaved(false); }} />
                      </label>
                      <p className="prod-hint">These numbers go into every order total your Agent shows. Change them here and every new order uses the new numbers.</p>
                      <SituationTeach topic="delivery" hint="Delivery situations your customers bring up." examples={examples} onChange={applyExamples} suggestions={SITUATION_TEMPLATES.delivery} />
                    </div>
                    <PhonePreview pageName={page.name}>
                      {products[0] ? (
                        (page.config.minOrder || 0) > 0 && products[0].Price < (page.config.minOrder || 0) ? (
                          <div className="pv-bubble">{`Dukkhito apu/bhaiya, amader minimum order ${money(page.config.minOrder || 0)} — ei product ti eka order hobe na.`}</div>
                        ) : (
                          <div className="pv-bubble">{`Order Summary:\n${products[0].Name} x1 — ${money(products[0].Price)}\n${(page.config.freeDeliveryAbove || 0) > 0 && products[0].Price >= (page.config.freeDeliveryAbove || 0) ? "Delivery: FREE" : `Delivery (Dhaka): ${money(page.config.deliveryInside)}`}\nTotal COD: ${money(products[0].Price + ((page.config.freeDeliveryAbove || 0) > 0 && products[0].Price >= (page.config.freeDeliveryAbove || 0) ? 0 : page.config.deliveryInside))}`}</div>
                        )
                      ) : (
                        <div className="pv-bubble">{`Delivery — inside Dhaka: ${money(page.config.deliveryInside)}\nDelivery — outside Dhaka: ${money(page.config.deliveryOutside)}`}</div>
                      )}
                      {bkashRule ? <div className="pv-bubble">{bkashRule}</div> : null}
                    </PhonePreview>
                  </div>
                )}
              </div>

              {/* Lesson — Offers & rules */}
              <div className="teach-lesson">
                {lessonHead("offers", "Offers & rules", page.config.discountAllowed ? `Discount up to ${page.config.maxDiscountPct || 0}% allowed` : "Fixed prices — no discounts")}
                {openLesson === "offers" && (
                  <div className="teach-body">
                    <div>
                      <label className="owner-toggle">
                        <input type="checkbox" checked={Boolean(page.config.discountAllowed)} onChange={(e) => { updateConfig({ discountAllowed: e.target.checked }); setTeachSaved(false); }} aria-label="Allow discounts" />
                        Allow discounts
                      </label>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
                        <label className="owner-field-label" style={{ flex: "1 1 140px" }}>
                          Biggest discount (%)
                          <input className="owner-input" type="number" min={0} max={90} value={page.config.maxDiscountPct ?? 0} disabled={!page.config.discountAllowed} onChange={(e) => { updateConfig({ maxDiscountPct: Number(e.target.value) || 0 }); setTeachSaved(false); }} />
                        </label>
                        <label className="owner-field-label" style={{ flex: "1 1 140px" }}>
                          Free delivery above (BDT, 0 = off)
                          <input className="owner-input" type="number" min={0} value={page.config.freeDeliveryAbove ?? 0} onChange={(e) => { updateConfig({ freeDeliveryAbove: Number(e.target.value) || 0 }); setTeachSaved(false); }} />
                        </label>
                        <label className="owner-field-label" style={{ flex: "1 1 140px" }}>
                          Minimum order (BDT, 0 = off)
                          <input className="owner-input" type="number" min={0} value={page.config.minOrder ?? 0} onChange={(e) => { updateConfig({ minOrder: Number(e.target.value) || 0 }); setTeachSaved(false); }} />
                        </label>
                      </div>
                      {page.config.discountAllowed && (
                        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                          <span style={{ fontWeight: 600 }}>If a customer pushes for more</span>
                          <span className="seg" role="tablist" aria-label="Negotiation style">
                            <button className={page.config.negotiationStyle !== "flexible" ? "active" : ""} onClick={() => { updateConfig({ negotiationStyle: "fixed" }); setTeachSaved(false); }}>Best price at once</button>
                            <button className={page.config.negotiationStyle === "flexible" ? "active" : ""} onClick={() => { updateConfig({ negotiationStyle: "flexible" }); setTeachSaved(false); }}>Meet halfway first</button>
                          </span>
                        </div>
                      )}
                      <label className="owner-field-label" style={{ display: "block", marginTop: 12 }}>
                        Return policy — answered in your exact words
                        <input className="owner-input" value={page.config.returnPolicy || ""} placeholder="e.g. Damaged item? Send a photo within 2 days — we replace it free." onChange={(e) => { updateConfig({ returnPolicy: e.target.value }); setTeachSaved(false); }} />
                      </label>
                      <p className="prod-hint">Your Agent never goes past these limits — not even if a customer insists.</p>
                      <SituationTeach topic="offers" hint="Price situations — teach the answer that holds your rules." examples={examples} onChange={applyExamples} suggestions={SITUATION_TEMPLATES.offers} />
                    </div>
                    <PhonePreview pageName={page.name}>
                      <div className="pv-bubble user">Discount hobe?</div>
                      <div className="pv-bubble">{page.config.discountAllowed ? `Apnar jonno sorbosheesh ${page.config.maxDiscountPct || 0}% discount dite parbo — eta amar last offer.` : "Dukkhito apu/bhaiya, ei product e discount nei — dam fixed."}</div>
                    </PhonePreview>
                  </div>
                )}
              </div>

              {/* Lesson — When customers try tricks */}
              <div className="teach-lesson">
                {lessonHead("tricks", "When customers try tricks", examples.filter((e) => (e.Topic || "general") === "tricks").length ? `${examples.filter((e) => (e.Topic || "general") === "tricks").length} safe answers taught` : "Fake payment, free delivery, pressure — be ready")}
                {openLesson === "tricks" && (
                  <div className="teach-body">
                    <div>
                      <p style={{ marginTop: 0 }}>Customers have many ways to trick an agent — a fake “I paid” message, pressure for free delivery, “send first, pay later”. Teach the safe answer for each trick once, and your Agent uses it every time, word for word.</p>
                      <SituationTeach topic="tricks" hint="Tap a ready lesson, make it your words, add it. Add your own tricks too." examples={examples} onChange={applyExamples} suggestions={SITUATION_TEMPLATES.tricks} />
                    </div>
                    <PhonePreview pageName={page.name}>
                      <span className="pv-label">The agent, facing a trick:</span>
                      <div className="pv-bubble user">Ami bKash e taka pathiyechi</div>
                      <div className="pv-bubble">Dhonnobad! Apnar bKash number er last 4 digit ar transaction ID ta din — check kore order confirm kore dicchi. ID chara amra payment confirm korte pari na.</div>
                    </PhonePreview>
                  </div>
                )}
              </div>

              {/* Lesson — Answers you teach */}
              <div className="teach-lesson">
                {lessonHead("answers", "Answers you teach", examples.length ? `${examples.length} answer${examples.length === 1 ? "" : "s"} saved — reused word for word` : "Teach once, the Agent reuses it forever")}
                {openLesson === "answers" && (
                  <div className="teach-body">
                    <div>
                      {examples.length === 0 && <p style={{ marginTop: 0 }}>When customers ask the same thing often, save your answer once — the Agent reuses it word for word, never its own words.</p>}
                      {examples.map((x, i) => (
                        <div className="ex-row" key={i}>
                          <div className="dash-row-main">
                            <div className="dash-row-title" style={{ fontWeight: 500 }}>{x.Question}<span className="sit-topic">{TOPIC_LABELS[x.Topic || "general"]}</span></div>
                            <div className="dash-row-sub">{x.Answer}</div>
                          </div>
                          <button type="button" className="prod-del" aria-label="Remove answer"
                            onClick={() => { setExamples((es) => es.filter((_, j) => j !== i)); setTeachSaved(false); }}>Remove</button>
                        </div>
                      ))}
                      <div style={{ display: "grid", gap: 8 }}>
                        <input className="owner-input" value={newEx.Question} placeholder="Customer asks… e.g. Do you deliver to Chattogram?" aria-label="Example question"
                          onChange={(e) => setNewEx({ ...newEx, Question: e.target.value })} />
                        <input className="owner-input" value={newEx.Answer} placeholder="Your Agent answers… e.g. Yes, in 2–3 days, BDT 120." aria-label="Example answer"
                          onChange={(e) => setNewEx({ ...newEx, Answer: e.target.value })} />
                        <p style={{ margin: 0 }}>
                          <button type="button" className="btn btn-outline btn-sm" disabled={!newEx.Question.trim() || !newEx.Answer.trim()}
                            onClick={() => { setExamples((es) => [...es, { Question: newEx.Question.trim(), Answer: newEx.Answer.trim() }]); setNewEx({ Question: "", Answer: "" }); setTeachSaved(false); }}>
                            + Add answer
                          </button>
                        </p>
                      </div>
                    </div>
                    <PhonePreview pageName={page.name}>
                      {examples.length ? (
                        <>
                          <span className="pv-label">Your newest taught answer:</span>
                          <div className="pv-bubble user">{examples[examples.length - 1].Question}</div>
                          <div className="pv-bubble">{examples[examples.length - 1].Answer}</div>
                        </>
                      ) : (
                        <>
                          <span className="pv-label">A good taught answer looks like this:</span>
                          <div className="pv-bubble user">Delivery charge koto?</div>
                          <div className="pv-bubble">Dhaka r vitore 60 taka, baire 120 taka. Order confirm hole delivery man ke taka dilei hobe.</div>
                        </>
                      )}
                    </PhonePreview>
                  </div>
                )}
              </div>

              {/* Lesson — Your voice */}
              <div className="teach-lesson">
                {lessonHead("voice", "Your voice", page.config.tone === "formal" ? "Formal" : page.config.tone === "short" ? "Short & direct" : "Friendly")}
                {openLesson === "voice" && (
                  <div className="teach-body">
                    <div>
                      <span className="seg" role="tablist" aria-label="Agent tone">
                        <button className={page.config.tone === "friendly" ? "active" : ""} onClick={() => { updateConfig({ tone: "friendly" }); setTeachSaved(false); }}>Friendly</button>
                        <button className={page.config.tone === "formal" ? "active" : ""} onClick={() => { updateConfig({ tone: "formal" }); setTeachSaved(false); }}>Formal</button>
                        <button className={page.config.tone === "short" ? "active" : ""} onClick={() => { updateConfig({ tone: "short" }); setTeachSaved(false); }}>Short &amp; direct</button>
                      </span>
                      <p className="prod-hint">Pick the voice that sounds like you. Prices and answers never change — only the way they are said.</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
                        <span style={{ fontWeight: 600 }}>Reply length</span>
                        <span className="seg" role="tablist" aria-label="Reply length">
                          <button className={page.config.replyLength === "short" ? "active" : ""} onClick={() => { updateConfig({ replyLength: "short" }); setTeachSaved(false); }}>Short</button>
                          <button className={page.config.replyLength !== "short" && page.config.replyLength !== "detailed" ? "active" : ""} onClick={() => { updateConfig({ replyLength: "balanced" }); setTeachSaved(false); }}>Balanced</button>
                          <button className={page.config.replyLength === "detailed" ? "active" : ""} onClick={() => { updateConfig({ replyLength: "detailed" }); setTeachSaved(false); }}>Detailed</button>
                        </span>
                      </div>
                      <label className="owner-toggle" style={{ marginTop: 12 }}>
                        <input type="checkbox" checked={page.config.emojiUse !== false} onChange={(e) => { updateConfig({ emojiUse: e.target.checked }); setTeachSaved(false); }} aria-label="Use emoji in celebrations" />
                        A little emoji when an order is confirmed 🎉
                      </label>
                      <SituationTeach topic="voice" hint="Questions about the agent itself, answered in your voice." examples={examples} onChange={applyExamples} suggestions={SITUATION_TEMPLATES.voice} />
                    </div>
                    <PhonePreview pageName={page.name}>
                      <span className="pv-label">An example in this voice:</span>
                      <div className="pv-bubble">
                        {page.config.tone === "formal"
                          ? `Welcome to ${page.name}. Please tap a product to place your order.`
                          : page.config.tone === "short"
                            ? "Tap a product to order."
                            : `Assalamu Alaikum! ${page.name} e shagotom — order korte product ta tap korun.`}
                      </div>
                    </PhonePreview>
                  </div>
                )}
              </div>

              <div className="teach-savebar">
                <button className="btn btn-primary" onClick={saveTeach} disabled={saving}>{saving ? "Saving…" : "Save — teach my Agent"}</button>
                <span className="teach-save-note">{teachSaved && done.teach ? teachMsg : teachSaved ? "All lessons saved." : "Unsaved changes — one save teaches every lesson at once."}</span>
              </div>
            </div>)}

            {/* Step 3 — Choose */}
            {activeStep === "choose" && (<div className="setup-step">
              {stepHead(3, "choose", "Choose what it can do", "Nothing turns on by itself. You pick every job.")}
              <div>
                {CAPABILITIES.map((c) => (
                  <div className="cap-row" key={c.id}>
                    <div className="dash-row-main">
                      <div className="dash-row-title">{c.name}</div>
                      <div className="dash-row-sub">{c.blurb}</div>
                    </div>
                    <label className="owner-toggle">
                      <input type="checkbox" checked={Boolean(caps[c.id])} onChange={(e) => setCaps((s) => ({ ...s, [c.id]: e.target.checked }))} aria-label={c.name} />
                      {caps[c.id] ? "ON" : "OFF"}
                    </label>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: 14, marginBottom: 0 }}>
                <button className="btn btn-primary" onClick={saveChoices} disabled={saving}>{saving ? "Saving…" : "Save choices"}</button>
                <span style={{ marginLeft: 10, color: "var(--ink-soft)", fontSize: 14 }}>{chosenCaps.length} of {CAPABILITIES.length} jobs selected{saveMsg && done.choose ? ` · ${saveMsg}` : ""}</span>
              </p>
            </div>)}

            {/* Step 4 — Test */}
            {activeStep === "test" && (<div className="setup-step">
              {stepHead(4, "test", "Test your Agent", "Play buyer with your own products. This is exactly how your customers will feel it.")}
              <div className="test-starters">
                <span className="pv-label">Try asking:</span>
                {starters.map((q) => (
                  <button key={q} type="button" className="test-starter" onClick={() => { testNonce.current += 1; setTestSend({ text: q, nonce: testNonce.current }); }}>{q}</button>
                ))}
              </div>
              <div className="chat-card" style={{ marginTop: 6 }}>
                <SandboxChat page={page} onInteract={() => mark("test")} externalSend={testSend} />
              </div>
              {done.test && <p style={{ marginBottom: 0, marginTop: 10 }}>You have tested your Agent. You can keep testing any time.</p>}
            </div>)}

            {/* Step 5 — Go Live */}
            {activeStep === "live" && (<div className="setup-step">
              {stepHead(5, "live", "Go Live", "One tap when you are ready. Pause any time.")}
              <div className="owner-grid" style={{ gap: 12 }}>
                <div>
                  <h4 className="agent-list-title">Your Agent will</h4>
                  <ul className="agent-list">
                    {(chosenCaps.length ? chosenCaps : [CAPABILITIES[0]]).map((c) => <li key={c.id}>{c.name} — for {page.name}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="agent-list-title">It will never, without your approval</h4>
                  <ul className="agent-list">
                    <li>Publish a post</li>
                    <li>Send an email</li>
                    <li>Give a refund</li>
                    <li>Spend money on ads</li>
                  </ul>
                </div>
              </div>
              <p style={{ marginTop: 14, marginBottom: 0 }}>
                <button className="btn btn-primary" disabled={completed < 4} onClick={activate}>Activate my Agent</button>
                {completed < 4 && <span style={{ marginLeft: 10, color: "var(--ink-soft)", fontSize: 14 }}>Finish steps 1–4 first — {completed} of 4 done.</span>}
              </p>
            </div>)}

            <div className="setup-nav-row">
              {prevStep ? <button type="button" className="btn btn-outline" onClick={() => setActiveStep(prevStep)}>← Back</button> : <span />}
              {nextStep && <button type="button" className="btn btn-primary" onClick={() => setActiveStep(nextStep)}>Continue →</button>}
            </div>
              </div>
            </div>
            {live && <p className="dash-foot">Connected to the platform API.</p>}
          </>
        )}
      </section>

      <nav className="owner-bottomnav" aria-label="Owner">
        {NAV.map((n) => (
          <Link key={n.id} href={n.href} className={n.id === "agent" ? "owner-nav-item active" : "owner-nav-item"} aria-current={n.id === "agent" ? "page" : undefined}>
            <span className="owner-nav-icon" aria-hidden="true"><OwnerNavIcon id={n.id} /></span>
            <span className="owner-nav-label">{n.label}</span>
            {n.id === "agent" && <span className="nav-new-dot" aria-label="New" />}
          </Link>
        ))}
      </nav>
    </div>
  );
}
