"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  changePassword, fetchPages, fetchUsage, getToken, logout, patchPageConfig,
  type PPage, type PUsage,
} from "@/lib/platform";
import PasswordInput from "@/components/PasswordInput";

const money = (n: number) => `BDT ${Number(n || 0).toLocaleString("en-IN")}`;

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "agent", label: "Page Agent" },
  { id: "security", label: "Security" },
  { id: "data", label: "Your data" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

/**
 * The Settings room — one place, named sections, MuseTrade pattern.
 * Everything here is real: Profile reads the signed-in account, Page
 * Agent edits the selected Page's live config, Security changes the
 * password on the backend, Your data shows the Page's usage record.
 */
export default function OwnerSettings() {
  const router = useRouter();
  const [section, setSection] = useState<SectionId>("profile");
  const [me, setMe] = useState<{ name?: string; email?: string; role?: string } | null>(null);
  const [pages, setPages] = useState<PPage[]>([]);
  const [pageId, setPageId] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [usage, setUsage] = useState<PUsage | null>(null);
  const [pwForm, setPwForm] = useState({ current: "", next: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  const page = pages.find((p) => p.id === pageId) || pages[0];

  useEffect(() => {
    if (!getToken()) { router.push("/owner/login"); return; }
    try { const u = JSON.parse(localStorage.getItem("pz_user") || "null"); if (u) setMe(u); } catch {}
    (async () => {
      const r = await fetchPages();
      setPages(r.pages);
      if (r.pages.length) setPageId(r.pages[0].id);
      setLoaded(true);
    })();
  }, [router]);

  useEffect(() => {
    if (!page) return;
    (async () => { setUsage(await fetchUsage(page.id)); })();
  }, [page?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function updateConfig(patch: Partial<PPage["config"]>) {
    if (!page) return;
    setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, config: { ...p.config, ...patch } } : p)));
    setSaveMsg("");
  }

  async function saveAgent() {
    if (!page) return;
    setSaving(true);
    const c = page.config;
    const r = await patchPageConfig(page.id, {
      welcome: c.welcome, tone: c.tone, language: c.language,
      deliveryInside: c.deliveryInside, deliveryOutside: c.deliveryOutside,
      bkashNumber: c.bkashNumber || "", bkashRule: c.bkashRule || "",
      discountAllowed: Boolean(c.discountAllowed), maxDiscountPct: Number(c.maxDiscountPct) || 0,
      handoverPhone: c.handoverPhone || "", hours: c.hours, followUpHours: Number(c.followUpHours) || 0,
    });
    setSaving(false);
    if (r?.live) { setPages((ps) => ps.map((p) => (p.id === page.id ? r.page : p))); setSaveMsg("Saved to your Page — it survives a reload and applies to your Agent at once."); }
    else setSaveMsg("Saved on this device only — the backend is offline, so it will not survive a reload.");
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setPwBusy(true); setPwMsg("");
    const r = await changePassword(pwForm.current, pwForm.next);
    setPwBusy(false);
    if (r.ok) { setPwForm({ current: "", next: "" }); setPwMsg("Password changed. Use the new one next time you sign in."); }
    else setPwMsg(r.error || "Could not change the password.");
  }

  function doLogout() { logout(); router.push("/owner/login"); }

  if (!loaded) return <div className="wrap"><section className="section">Loading…</section></div>;

  return (
    <div className="wrap owner-shell">
      <section className="section owner-section">
        <div className="page-head-x">
          <h1>Settings</h1>
          <p>Your account, your Page Agent, your security — one room, everything in its place.</p>
        </div>
        <p style={{ margin: "0 0 6px" }}><Link href="/owner">← Dashboard</Link></p>

        <div className="settings-shell">
          <nav className="settings-side" aria-label="Settings sections">
            {SECTIONS.map((s) => (
              <button key={s.id} type="button" className={section === s.id ? "settings-tab active" : "settings-tab"}
                onClick={() => setSection(s.id)} aria-current={section === s.id ? "page" : undefined}>
                {s.label}
              </button>
            ))}
          </nav>

          <div className="settings-main">
            {section === "profile" && (
              <div className="owner-card">
                <h3 style={{ marginTop: 0 }}>Profile</h3>
                <div className="dash-row"><div className="dash-row-main"><div className="dash-row-sub">Name</div><div className="dash-row-title">{me?.name || "—"}</div></div></div>
                <div className="dash-row"><div className="dash-row-main"><div className="dash-row-sub">Email — your sign-in</div><div className="dash-row-title">{me?.email || "—"}</div></div></div>
                <div className="dash-row"><div className="dash-row-main"><div className="dash-row-sub">Account type</div><div className="dash-row-title">{me?.role === "admin" ? "Admin — you run the platform" : "Page owner"}</div></div></div>
                <div className="dash-row"><div className="dash-row-main"><div className="dash-row-sub">Your Pages</div><div className="dash-row-title">{pages.length} connected to this account{pages.length ? ` — ${pages.map((p) => p.name).join(", ")}` : ""}</div></div></div>
                <p style={{ marginBottom: 0, color: "var(--ink-soft)", fontSize: 14 }}>
                  Name and email come from your application. To change them, contact us and we will update your account.
                </p>
              </div>
            )}

            {section === "agent" && (
              <div className="owner-card">
                <h3 style={{ marginTop: 0 }}>Page Agent</h3>
                {!page ? (
                  <p style={{ marginBottom: 0 }}>No Page yet. <Link href="/owner/agent">Add your Page →</Link></p>
                ) : (
                  <>
                    <label className="owner-field-label">
                      Settings for
                      <select className="owner-input" value={page.id} onChange={(e) => setPageId(e.target.value)} aria-label="Choose a Page">
                        {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </label>
                    <label className="owner-field-label" style={{ marginTop: 12, display: "block" }}>
                      Welcome message
                      <input className="owner-input" value={page.config.welcome} onChange={(e) => updateConfig({ welcome: e.target.value })} />
                    </label>
                    <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                      <label className="owner-field-label" style={{ flex: "1 1 160px" }}>
                        Tone
                        <select className="owner-input" value={page.config.tone} onChange={(e) => updateConfig({ tone: e.target.value })}>
                          <option value="friendly">Friendly</option>
                          <option value="formal">Formal</option>
                          <option value="short">Short &amp; direct</option>
                        </select>
                      </label>
                      <label className="owner-field-label" style={{ flex: "1 1 160px" }}>
                        Language
                        <select className="owner-input" value={page.config.language} onChange={(e) => updateConfig({ language: e.target.value })}>
                          <option value="bangla-banglish">Bangla + Banglish</option>
                          <option value="bangla">Bangla</option>
                          <option value="english">English</option>
                        </select>
                      </label>
                      <label className="owner-field-label" style={{ flex: "1 1 160px" }}>
                        Open hours
                        <input className="owner-input" value={page.config.hours} onChange={(e) => updateConfig({ hours: e.target.value })} placeholder="10am-10pm" />
                      </label>
                    </div>
                    <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                      <label className="owner-field-label" style={{ flex: "1 1 160px" }}>
                        Delivery — Dhaka inside (BDT)
                        <input className="owner-input" type="number" min={0} value={page.config.deliveryInside} onChange={(e) => updateConfig({ deliveryInside: Number(e.target.value) || 0 })} />
                      </label>
                      <label className="owner-field-label" style={{ flex: "1 1 160px" }}>
                        Delivery — outside Dhaka (BDT)
                        <input className="owner-input" type="number" min={0} value={page.config.deliveryOutside} onChange={(e) => updateConfig({ deliveryOutside: Number(e.target.value) || 0 })} />
                      </label>
                    </div>
                    <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                      <label className="owner-field-label" style={{ flex: "1 1 160px" }}>
                        bKash number (for advance)
                        <input className="owner-input" value={page.config.bkashNumber || ""} onChange={(e) => updateConfig({ bkashNumber: e.target.value })} placeholder="01XXXXXXXXX" inputMode="tel" />
                      </label>
                      <label className="owner-field-label" style={{ flex: "1 1 160px" }}>
                        Hand over to this phone
                        <input className="owner-input" value={page.config.handoverPhone || ""} onChange={(e) => updateConfig({ handoverPhone: e.target.value })} placeholder="When the Agent is stuck" inputMode="tel" />
                      </label>
                    </div>
                    <label className="owner-field-label" style={{ marginTop: 12, display: "block" }}>
                      bKash rule
                      <input className="owner-input" value={page.config.bkashRule || ""} onChange={(e) => updateConfig({ bkashRule: e.target.value })} placeholder="e.g. No advance inside Dhaka; BDT 200 advance for outside orders" />
                    </label>
                    <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                      <label className="owner-toggle" style={{ paddingBottom: 8 }}>
                        <input type="checkbox" checked={Boolean(page.config.discountAllowed)} onChange={(e) => updateConfig({ discountAllowed: e.target.checked })} />
                        Agent may offer a discount
                      </label>
                      <label className="owner-field-label" style={{ flex: "0 1 150px" }}>
                        Max discount %
                        <input className="owner-input" type="number" min={0} max={90} value={page.config.maxDiscountPct ?? 0} onChange={(e) => updateConfig({ maxDiscountPct: Number(e.target.value) || 0 })} disabled={!page.config.discountAllowed} />
                      </label>
                      <label className="owner-field-label" style={{ flex: "0 1 170px" }}>
                        Follow up after (hours)
                        <input className="owner-input" type="number" min={0} value={page.config.followUpHours ?? 0} onChange={(e) => updateConfig({ followUpHours: Number(e.target.value) || 0 })} />
                      </label>
                    </div>
                    <p style={{ marginBottom: 0 }}>
                      <button className="btn btn-primary" onClick={saveAgent} disabled={saving}>{saving ? "Saving…" : "Save agent settings"}</button>
                      {saveMsg && <span style={{ marginLeft: 10, fontSize: 14, color: "var(--ink-soft)" }}>{saveMsg}</span>}
                    </p>
                    <p style={{ marginBottom: 0, fontSize: 14, color: "var(--ink-soft)" }}>
                      Products and taught answers live in <Link href="/owner/agent">Page Setup → Step 2 (Teach)</Link> — that is where your catalogue is managed.
                    </p>
                  </>
                )}
              </div>
            )}

            {section === "security" && (
              <form className="owner-card" onSubmit={submitPassword}>
                <h3 style={{ marginTop: 0 }}>Security</h3>
                <p style={{ marginTop: 0 }}>Signed in as <strong>{me?.email || "—"}</strong>. Your session lasts 7 days on this device.</p>
                <label className="owner-field-label">
                  Current password
                  <PasswordInput autoComplete="current-password" value={pwForm.current} onChange={(v) => setPwForm({ ...pwForm, current: v })} required />
                </label>
                <label className="owner-field-label" style={{ marginTop: 10, display: "block" }}>
                  New password (at least 6 characters)
                  <PasswordInput autoComplete="new-password" value={pwForm.next} onChange={(v) => setPwForm({ ...pwForm, next: v })} required />
                </label>
                <p style={{ marginBottom: 0 }}>
                  <button className="btn btn-primary btn-sm" type="submit" disabled={pwBusy || pwForm.next.length < 6}>{pwBusy ? "Changing…" : "Change password"}</button>
                  {pwMsg && <span style={{ marginLeft: 10, fontSize: 14 }}>{pwMsg}</span>}
                </p>
                <div style={{ borderTop: "1px solid var(--line-soft)", marginTop: 16, paddingTop: 14 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={doLogout}>Log out of this device</button>
                  <span style={{ marginLeft: 10, fontSize: 13.5, color: "var(--ink-faint)" }}>We never ask for your Facebook password — Pages connect on Facebook&apos;s own window.</span>
                </div>
              </form>
            )}

            {section === "data" && (
              <div className="owner-card">
                <h3 style={{ marginTop: 0 }}>Your data</h3>
                {!page ? (
                  <p style={{ marginBottom: 0 }}>No Page yet — your usage record starts with your first Page.</p>
                ) : (
                  <>
                    <label className="owner-field-label">
                      Usage for
                      <select className="owner-input" value={page.id} onChange={(e) => setPageId(e.target.value)} aria-label="Choose a Page">
                        {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </label>
                    <div className="stat-grid" style={{ marginTop: 14 }}>
                      <div className="stat-card"><div className="stat-label">Customer taps</div><div className="stat-value">{usage?.taps ?? "—"}</div><div className="stat-sub">in the agent chat</div></div>
                      <div className="stat-card"><div className="stat-label">AI replies</div><div className="stat-value">{usage?.geminiCalls ?? "—"}</div><div className="stat-sub">free-form answers</div></div>
                      <div className="stat-card"><div className="stat-label">Orders</div><div className="stat-value">{usage?.orders ?? "—"}</div><div className="stat-sub">taken by your agent</div></div>
                      <div className="stat-card"><div className="stat-label">Order value</div><div className="stat-value">{usage ? money(usage.orderValueBDT) : "—"}</div><div className="stat-sub">all time, this Page</div></div>
                    </div>
                    <p style={{ marginBottom: 0, fontSize: 14, color: "var(--ink-soft)" }}>
                      Your catalogue, settings and orders are stored on the Pazebook platform and survive restarts.
                      Your customers&apos; messages are never sold or shared. Page connection, when it opens, happens on
                      Facebook&apos;s own window — we never see your Facebook password.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
