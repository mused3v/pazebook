"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DEMO_SERVICES, applyForAgent } from "@/lib/platform";
import PasswordInput from "@/components/PasswordInput";

const CATEGORIES = ["Fashion", "Gadgets & Electronics", "Home & Living", "Beauty & Care", "Food", "Grocery", "Services", "Other"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The owner application form — the front door of the platform.
 * Submitting creates the owner's real account + a pending Page on the
 * backend and logs them straight into the Page Agent setup dashboard.
 * We review every application personally before the Page goes active.
 */
export default function GetStarted() {
  const router = useRouter();
  const [form, setForm] = useState({
    ownerName: "", email: "", password: "", phone: "",
    pageName: "", pageUrl: "", category: "Fashion", note: "",
  });
  const [services, setServices] = useState<string[]>(["sales-chat"]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };
  const toggleService = (id: string) =>
    setServices((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.ownerName.trim()) er.ownerName = "Your name is required.";
    if (!EMAIL_RE.test(form.email.trim())) er.email = "Enter a valid email address.";
    if (form.password.length < 6) er.password = "Password must be at least 6 characters.";
    if (!form.phone.trim()) er.phone = "Phone / WhatsApp number is required.";
    if (!form.pageName.trim()) er.pageName = "Your Facebook Page name is required.";
    if (!form.pageUrl.trim()) er.pageUrl = "Your Facebook Page link is required.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true); setFormError("");
    const r = await applyForAgent({ ...form, email: form.email.trim(), services });
    setBusy(false);
    if (r.ok) { router.push("/owner/agent?welcome=1"); return; }
    if (r.fieldErrors) setErrors(r.fieldErrors);
    setFormError(r.error || "Something went wrong — check the form and try again.");
  }

  const field = (label: string, key: keyof typeof form, node: React.ReactNode) => (
    <label className="owner-field-label" style={{ display: "block" }}>
      {label}
      {node}
      {errors[key] && <span className="owner-error" style={{ display: "block", fontSize: 13, marginTop: 4 }}>{errors[key]}</span>}
    </label>
  );

  return (
    <div className="wrap">
      <section className="section" style={{ paddingBottom: 56 }}>
        <div className="gs-grid">
          <div>
            <p className="hero-badge"><span aria-hidden="true">✦</span> Get AI Agentic Workflow</p>
            <h1 className="hero-title" style={{ fontSize: "clamp(30px, 5vw, 44px)", textAlign: "left" }}>
              One AI agent for your whole Facebook Page.
            </h1>
            <p className="hero-sub" style={{ textAlign: "left", margin: "14px 0 20px" }}>
              It answers messages, takes orders, confirms COD, sends delivery updates and writes
              your daily report — while you monitor everything and approve anything big.
            </p>
            <div className="gs-steps">
              <div className="gs-step"><span className="gs-num">1</span><div><strong>Apply here</strong><p>Tell us about you and your Page. It takes two minutes.</p></div></div>
              <div className="gs-step"><span className="gs-num">2</span><div><strong>Set up your agent</strong><p>You land straight in the setup dashboard — connect, teach, choose, test.</p></div></div>
              <div className="gs-step"><span className="gs-num">3</span><div><strong>We review &amp; activate</strong><p>We review every application personally, then your Page goes active.</p></div></div>
            </div>
            <p style={{ fontSize: 14, color: "var(--ink-soft)", marginTop: 18 }}>
              Already have an account? <Link href="/owner/login" style={{ color: "var(--brand)", fontWeight: 600 }}>Sign in →</Link>
            </p>
            <p style={{ fontSize: 13, color: "var(--ink-faint)" }}>
              We never ask for your Facebook password or any developer key — Pages connect on Facebook&apos;s own window.
            </p>
          </div>

          <form onSubmit={submit} className="owner-card login-form" style={{ display: "grid", gap: 12, alignSelf: "start" }}>
            <h2 style={{ margin: "0 0 2px", fontSize: 20 }}>Apply for your Page Agent</h2>
            {field("Your name", "ownerName",
              <input className="owner-input" type="text" autoComplete="name" value={form.ownerName} onChange={set("ownerName")} required />)}
            {field("Email", "email",
              <input className="owner-input" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set("email")} required />)}
            {field("Create a password", "password",
              <PasswordInput autoComplete="new-password" value={form.password} onChange={(v) => setForm((f) => ({ ...f, password: v }))} required />)}
            {field("Phone / WhatsApp", "phone",
              <input className="owner-input" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={set("phone")} required />)}
            {field("Facebook Page name", "pageName",
              <input className="owner-input" type="text" value={form.pageName} onChange={set("pageName")} required />)}
            {field("Facebook Page link", "pageUrl",
              <input className="owner-input" type="text" inputMode="url" placeholder="facebook.com/yourpage" value={form.pageUrl} onChange={set("pageUrl")} required />)}
            {field("Category", "category",
              <select className="owner-input" value={form.category} onChange={set("category")}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>)}
            <div>
              <span className="owner-field-label">Services you want</span>
              <div className="filter-row" style={{ marginTop: 8 }}>
                {DEMO_SERVICES.map((s) => (
                  <button type="button" key={s.id} className={services.includes(s.id) ? "filter-chip active" : "filter-chip"}
                    aria-pressed={services.includes(s.id)} onClick={() => toggleService(s.id)}>
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
            {field("Anything we should know? (optional)", "note",
              <textarea className="owner-input" rows={3} value={form.note} onChange={set("note")} />)}
            {formError && <p className="owner-error" style={{ margin: 0 }}>{formError}</p>}
            <button className="btn btn-primary login-submit" type="submit" disabled={busy}>
              {busy ? "Please wait…" : "Apply & set up my agent"}
            </button>
            <p style={{ margin: 0, fontSize: 13, color: "var(--ink-faint)", textAlign: "center" }}>
              Submitting creates your account and opens your setup dashboard right away.
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
