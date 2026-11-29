"use client";

import { useEffect, useState } from "react";

/**
 * The hero's one dynamic element: "We're your partners in ___" with the
 * last word cycling through the agent's real jobs. Quiet by design —
 * one word at a time, fixed height (no layout shift), slow rhythm, and
 * fully static for reduced-motion visitors.
 */
const WORDS = ["Sales", "Support", "Delivery", "Marketing", "Reports", "Growth"];

export default function RotatingWord() {
  const [i, setI] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, []);

  if (reduced) return <span className="rot-word-static">Sales</span>;

  return (
    <span className="rotator" role="text" aria-label={`Sales, Support, Delivery, Marketing, Reports and Growth`}>
      {WORDS.map((w, k) => (
        <span key={w} className={k === i ? "rot-word active" : "rot-word"} aria-hidden={k !== i}>
          {w}
        </span>
      ))}
    </span>
  );
}
