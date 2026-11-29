"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getToken } from "@/lib/platform";

/**
 * The one entry point into the Page Agent:
 * - logged out → the login page first (which sends owners on to setup,
 *   and new visitors on to the application form);
 * - logged in  → straight to the Page setup, where an owner can set up
 *   a new Page or manage the Pages they already run.
 */
export default function StartAgentLink({
  className,
  children = "Start your Page Agent",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const [href, setHref] = useState("/owner/login?next=/owner/agent");
  useEffect(() => {
    if (getToken()) setHref("/owner/agent");
  }, []);
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
