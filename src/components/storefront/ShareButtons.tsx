"use client";

import React, { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
} from "@/components/brand/SocialIcons";

export function ShareButtons({
  title,
  urlPath,
}: {
  title: string;
  urlPath: string;
}) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${urlPath}`
      : urlPath;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title} — ${shareUrl}`)}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 mr-1">
        <Share2 className="h-3.5 w-3.5" />
        Share
      </span>
      <a
        href="https://www.facebook.com/profile.php?id=61596894008911"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit ShopVanta on Facebook"
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-xs font-medium text-neutral-700 hover:border-orange-500 hover:text-orange-600 transition-colors"
      >
        <FacebookIcon className="h-3.5 w-3.5" />
        Facebook Page
      </a>
      <a
        href={fbHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-xs font-medium text-neutral-700 hover:border-orange-500 hover:text-orange-600 transition-colors"
      >
        <FacebookIcon className="h-3.5 w-3.5" />
        Share
      </a>
      <a
        href="https://www.instagram.com/shopvanta_ec"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit ShopVanta on Instagram"
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-xs font-medium text-neutral-700 hover:border-orange-500 hover:text-orange-600 transition-colors"
      >
        <InstagramIcon className="h-3.5 w-3.5" />
        Instagram
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-xs font-medium text-neutral-700 hover:border-[#25D366] hover:text-[#16a34a] transition-colors"
      >
        <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
        WhatsApp
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-xs font-medium text-neutral-700 hover:border-neutral-950 transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            Copied
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" />
            Copy Link
          </>
        )}
      </button>
    </div>
  );
}
