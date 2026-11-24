"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Header() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [lang, setLang] = useState<"EN" | "বাংলা">("EN");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="logo" aria-label="Pazebook home">
          <span className="logo-mark">P</span>
          <span className="logo-word">pazebook</span>
        </Link>

        <form className="header-search" onSubmit={submit} role="search">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products or Pages…"
            aria-label="Search products or Pages"
          />
          <button type="submit">Search</button>
        </form>

        <nav className="header-nav" aria-label="Main">
          <Link href="/search">Shop</Link>
          <Link href="/escrow" className="nav-escrow">
            Escrow · Buy Safe
          </Link>
          <Link href="/premium">Premium</Link>
          <button
            type="button"
            className="lang-toggle"
            onClick={() => setLang(lang === "EN" ? "বাংলা" : "EN")}
            aria-label="Toggle language (visual demo)"
          >
            {lang === "EN" ? "বাংলা | EN" : "EN | বাংলা"}
          </button>
        </nav>
      </div>
    </header>
  );
}
