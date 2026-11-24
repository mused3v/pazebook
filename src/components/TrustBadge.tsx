import type { TrustTier } from "@/lib/data";

export function ShieldIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3z" fill="currentColor" opacity="0.18" />
      <path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.5 12l2.4 2.4L15.6 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TrustBadge({ tier, score }: { tier: TrustTier; score?: number }) {
  return (
    <span className={`badge badge-${tier.toLowerCase()}`}>
      <ShieldIcon size={12} />
      {tier}
      {score !== undefined ? <span className="badge-score">{score}</span> : null}
    </span>
  );
}

export function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="stars" aria-label={`Rated ${rating} out of 5`}>
      {"★".repeat(full)}
      <span className="stars-empty">{"★".repeat(5 - full)}</span>
    </span>
  );
}
