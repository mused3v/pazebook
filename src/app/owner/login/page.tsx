"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { login } from "@/lib/platform";
import PasswordInput from "@/components/PasswordInput";

/**
 * Real sign-in. The backend verifies the password (scrypt) and returns a
 * JWT session: admins land on /admin, page owners on /owner. New owners
 * don't sign up here — they apply via /get-started.
 */
export default function OwnerLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const r = await login(email.trim(), password);
    setBusy(false);
    if (r.ok && r.user) {
      if (r.user.role === "admin") { router.push("/admin"); return; }
      // Arriving from "Start your Page Agent" (?next=/owner/agent):
      // owners go on to set up their Page; everyone else lands on
      // their dashboard.
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/owner") ? next : "/owner");
    } else setError(r.error || "Sign-in failed. Try again.");
  }

  return (
    <div className="wrap">
      <section className="section login-shell" style={{ maxWidth: 440, margin: "0 auto", paddingBottom: 56 }}>
        <div className="page-head-x" style={{ textAlign: "left" }}>
          <h1>Welcome back</h1>
          <p>Sign in to manage your Page, orders and Page Agent.</p>
        </div>
        <form onSubmit={submit} className="owner-card login-form" style={{ display: "grid", gap: 12 }}>
          <label>
            Email
            <input className="owner-input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <PasswordInput autoComplete="current-password" value={password} onChange={setPassword} required />
          </label>
          {error && <p className="owner-error">{error}</p>}
          <button className="btn btn-primary login-submit" type="submit" disabled={busy}>
            {busy ? "Please wait…" : "Continue"}
          </button>
          <p style={{ margin: 0, fontSize: 14, color: "var(--ink-soft)", textAlign: "center" }}>
            New here?{" "}
            <Link href="/get-started" style={{ color: "var(--brand)", fontWeight: 600 }}>Get your Page Agent →</Link>
          </p>
          <p style={{ margin: 0, fontSize: 13, color: "var(--ink-faint)", textAlign: "center" }}>
            We never ask for your Facebook password — Pages connect on Facebook&apos;s own window.
          </p>
        </form>
      </section>
    </div>
  );
}
