"use client";

import Script from "next/script";
import { isActiveGoogleTagId } from "@/lib/analytics";

export {
  pushAnalyticsEvent,
  trackAddToCart,
  trackBeginCheckout,
  trackPurchase,
  trackViewItem,
} from "@/lib/analytics";

const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || "";

export function GoogleIntegrations({
  adsenseClientId,
}: {
  adsenseClientId?: string;
}) {
  const hasAds = isActiveGoogleTagId(GOOGLE_ADS_ID, "AW-");
  const hasAdsense = Boolean(
    adsenseClientId &&
      adsenseClientId.startsWith("ca-pub-") &&
      !adsenseClientId.includes("XXXX")
  );

  if (!hasAds && !hasAdsense) {
    return null;
  }

  return (
    <>
      {hasAds && (
        <Script id="shopvanta-gtag-ads" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('config', ${JSON.stringify(GOOGLE_ADS_ID)});`}
        </Script>
      )}
      {hasAdsense && (
        <Script
          id="shopvanta-adsense"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClientId!)}`}
          strategy="lazyOnload"
          crossOrigin="anonymous"
        />
      )}
    </>
  );
}
