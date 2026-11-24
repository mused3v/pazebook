"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
  };
  return (
    <form className="hero-search" onSubmit={go} role="search">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search products or Pages…"
        aria-label="Search products or Pages"
      />
      <button type="submit">Search</button>
    </form>
  );
}
