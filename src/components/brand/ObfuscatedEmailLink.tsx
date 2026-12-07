"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const EMAIL_PARTS = ["rajkalola082", "gmail.com"] as const;
const emptySubscribe = () => () => {};

/**
 * Renders a support email link only after client hydration so bots scraping
 * raw SSR HTML cannot harvest a plain-text address.
 */
export function ObfuscatedEmailLink({
  className = "hover:text-white",
  fallbackLabel = "Online Support Desk",
}: {
  className?: string;
  fallbackLabel?: string;
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <Link href="/contact" className={className}>
        {fallbackLabel}
      </Link>
    );
  }

  const address = `${EMAIL_PARTS[0]}@${EMAIL_PARTS[1]}`;

  return (
    <a href={`mailto:${address}`} className={className}>
      {address}
    </a>
  );
}
