"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/platform";

export default function OwnerLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("owner@pazebook.demo");
  const [password, setPassword] = useState("demo");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setNote("");
    const r = await login(email.trim(), password);
    setBusy(false);
    if (r.ok) {
      if (!r.live) setNote("Backend not reachable — signed in with local demo mode.");
      router.push("/owner");
    } else {
      setError(r.error || "Login failed.");
    }
  }

  return (
    <div className="wrap">
      <section className="section login-shell" style={{ maxWidth: 440, margin: "0 auto", paddingBottom: 56 }}>
        <h1 className="section-title">Page Owner Login</h1>
        <p className="section-sub">
          Demo login for testing the platform: any email with password{" "}
          <strong>demo</strong> (pre-filled). Real owner accounts come with the
          full launch. We will never ask for your Facebook password or any key.
        </p>
        <form onSubmit={submit} className="owner-card login-form" style={{ display: "grid", gap: 12 }}>
          <label>
            Email
            <input className="owner-input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input className="owner-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="owner-error">{error}</p>}
          {note && <p>{note}</p>}
          <button className="btn btn-primary login-submit" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in to my dashboard"}
          </button>
        </form>
      </section>
    </div>
  );
}
