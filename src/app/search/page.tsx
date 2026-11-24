import { Suspense } from "react";
import SearchClient from "./SearchClient";

export const metadata = { title: "Search — Pazebook" };

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="wrap" style={{ padding: 32 }}>Loading results…</div>}>
      <SearchClient />
    </Suspense>
  );
}
