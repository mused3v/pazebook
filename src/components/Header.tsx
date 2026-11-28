"use client";

import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [lang, setLang] = useState<"EN" | "বাংলা">("EN");

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="logo" aria-label="Pazebook home">
          <span className="logo-mark">P</span>
          <span className="logo-word">pazebook</span>
        </Link>

        <nav className="header-nav" aria-label="Main">
          <Link href="/search">Shop</Link>
          <Link href="/escrow" className="nav-escrow">
            Escrow · Buy Safe
          </Link>
          <Link href="/premium">Premium</Link>
          <Link href="/for-pages">For Page Owners</Link>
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
