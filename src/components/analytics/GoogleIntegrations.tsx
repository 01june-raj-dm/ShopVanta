"use client";

import Script from "next/script";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID?.trim() || "";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "";
const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || "";
const GOOGLE_ADS_CONVERSION_LABEL =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL?.trim() || "";

function isActiveId(value: string, placeholderPrefix: string): boolean {
  if (!value) return false;
  if (value.includes("XXXX")) return false;
  return value.startsWith(placeholderPrefix);
}

export function pushAnalyticsEvent(
  eventName: string,
  params: Record<string, unknown>
) {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...params });

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}

export function trackViewItem(item: {
  id: string;
  name: string;
  category?: string;
  price: number;
}) {
  pushAnalyticsEvent("view_item", {
    currency: "INR",
    value: item.price,
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_category: item.category || "General",
        price: item.price,
      },
    ],
  });
}

export function trackAddToCart(item: {
  id: string;
  name: string;
  category?: string;
  price: number;
  quantity: number;
}) {
  pushAnalyticsEvent("add_to_cart", {
    currency: "INR",
    value: item.price * item.quantity,
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_category: item.category || "General",
        price: item.price,
        quantity: item.quantity,
      },
    ],
  });
}

export function trackBeginCheckout(params: {
  value: number;
  items: Array<{
    id: string;
    name: string;
    category?: string;
    price: number;
    quantity: number;
  }>;
}) {
  pushAnalyticsEvent("begin_checkout", {
    currency: "INR",
    value: params.value,
    items: params.items.map((item) => ({
      item_id: item.id,
      item_name: item.name,
      item_category: item.category || "General",
      price: item.price,
      quantity: item.quantity,
    })),
  });
}

export function trackPurchase(params: {
  transactionId: string;
  value: number;
  shipping: number;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
}) {
  pushAnalyticsEvent("purchase", {
    transaction_id: params.transactionId,
    currency: "INR",
    value: params.value,
    shipping: params.shipping,
    items: params.items.map((item) => ({
      item_id: item.id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
  });

  if (
    typeof window !== "undefined" &&
    typeof window.gtag === "function" &&
    isActiveId(GOOGLE_ADS_ID, "AW-") &&
    GOOGLE_ADS_CONVERSION_LABEL
  ) {
    window.gtag("event", "conversion", {
      send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_CONVERSION_LABEL}`,
      value: params.value,
      currency: "INR",
      transaction_id: params.transactionId,
    });
  }
}

export function GoogleIntegrations() {
  const hasGa4 = isActiveId(GA4_ID, "G-");
  const hasGtm = isActiveId(GTM_ID, "GTM-");
  const hasAds = isActiveId(GOOGLE_ADS_ID, "AW-");
  const primaryGtagId = hasGa4 ? GA4_ID : hasAds ? GOOGLE_ADS_ID : "";

  return (
    <>
      {hasGtm && (
        <Script id="shopvanta-gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      )}

      {primaryGtagId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${primaryGtagId}`}
            strategy="afterInteractive"
          />
          <Script id="shopvanta-gtag" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
${hasGa4 ? `gtag('config', '${GA4_ID}', { send_page_view: true });` : ""}
${hasAds ? `gtag('config', '${GOOGLE_ADS_ID}');` : ""}`}
          </Script>
        </>
      )}
    </>
  );
}
