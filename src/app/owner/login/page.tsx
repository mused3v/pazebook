"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/platform";

/**
 * Owner sign-in / sign-up. Normal product copy; the underlying auth is
 * demo-behaviour (platform API when reachable, local fallback otherwise) —
 * that fact lives in code, not in UI banners.
 */
export default function OwnerLogin() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [shop, setShop] = useState("");
  const [email, setEmail] = useState("owner@stylemartbd.com");
  const [password, setPassword] = useState("demo");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const r = await login(email.trim(), password);
    setBusy(false);
    if (r.ok) router.push("/owner");
    else setError(r.error || "Sign-in failed. Try again.");
  }

  return (
    <div className="wrap">
      <section className="section login-shell" style={{ maxWidth: 440, margin: "0 auto", paddingBottom: 56 }}>
        <div className="page-head-x" style={{ textAlign: "left" }}>
          <h1>{mode === "in" ? "Welcome back" : "Create your account"}</h1>
          <p>{mode === "in"
            ? "Sign in to manage your Page, orders and Page Agent."
            : "Sell smarter — connect your Page and turn on your Page Agent."}</p>
        </div>
        <form onSubmit={submit} className="owner-card login-form" style={{ display: "grid", gap: 12 }}>
          {mode === "up" && (
            <label>
              Shop / Page name
              <input className="owner-input" type="text" autoComplete="organization" value={shop} onChange={(e) => setShop(e.target.value)} required />
            </label>
          )}
          <label>
            Email
            <input className="owner-input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input className="owner-input" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="owner-error">{error}</p>}
          <button className="btn btn-primary login-submit" type="submit" disabled={busy}>
            {busy ? "Please wait…" : mode === "in" ? "Continue" : "Create account"}
          </button>
          <p style={{ margin: 0, fontSize: 14, color: "var(--ink-soft)", textAlign: "center" }}>
            {mode === "in" ? (
              <>New to Pazebook?{" "}
                <button type="button" className="text-link-btn" onClick={() => setMode("up")}>Create an account</button></>
            ) : (
              <>Already have an account?{" "}
                <button type="button" className="text-link-btn" onClick={() => setMode("in")}>Sign in</button></>
            )}
          </p>
          <p style={{ margin: 0, fontSize: 13, color: "var(--ink-faint)", textAlign: "center" }}>
            We never ask for your Facebook password — Pages connect on Facebook&apos;s own window.
          </p>
        </form>
      </section>
    </div>
  );
}
