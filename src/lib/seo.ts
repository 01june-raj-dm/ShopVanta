import type { Metadata } from "next";
import type { BlogPost, Category, Product } from "@/types/database";
import {
  FACEBOOK_PROFILE_URL,
  GOOGLE_BUSINESS_PROFILE_URL,
  INSTAGRAM_PROFILE_URL,
} from "@/components/brand/SocialIcons";
import { getEffectivePrice } from "./pricing";

export const SITE_NAME = "ShopVanta";
export const SITE_TAGLINE = "Shop Smart. Live Better.";
export const DEFAULT_GA4_ID = "G-WD612K9FMH";
export const DEFAULT_GTM_ID = "GTM-52MD5VFP";
export const DEFAULT_ADSENSE_CLIENT_ID = "ca-pub-7954370346223130";
export const DEFAULT_GSC_VERIFICATION =
  "T3maSYCQXu3tJtyPQkRptPr8PH30p8rcYY4f0fWnN9M";

function resolvePublicId(envValue: string | undefined, fallback: string): string {
  const val = envValue?.trim() || "";
  if (!val || val.includes("XXXX")) return fallback;
  return val;
}

export function getGa4Id(): string {
  return resolvePublicId(process.env.NEXT_PUBLIC_GA4_ID, DEFAULT_GA4_ID);
}

export function getGtmId(): string {
  return resolvePublicId(process.env.NEXT_PUBLIC_GTM_ID, DEFAULT_GTM_ID);
}

export function getAdsenseClientId(): string {
  return resolvePublicId(
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID,
    DEFAULT_ADSENSE_CLIENT_ID
  );
}

export function getGscVerification(): string {
  return resolvePublicId(
    process.env.NEXT_PUBLIC_GSC_VERIFICATION,
    DEFAULT_GSC_VERIFICATION
  );
}
export const DEFAULT_DESCRIPTION =
  "ShopVanta is your modern multi-category shopping destination for Men's & Women's Fashion, Electronics, Beauty, Home & Living, Footwear, Accessories, and Kids Collection.";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.RENDER_EXTERNAL_URL?.trim() ||
    process.env.URL?.trim() ||
    "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function buildMetadata(options: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  type?: "website" | "article";
  noIndex?: boolean;
  keywords?: string[];
  absoluteTitle?: boolean;
}): Metadata {
  const url = absoluteUrl(options.path);
  const ogImage = options.image
    ? options.image.startsWith("http")
      ? options.image
      : absoluteUrl(options.image)
    : absoluteUrl("/images/og-default.jpg");

  return {
    title: options.absoluteTitle ? { absolute: options.title } : options.title,
    description: options.description,
    keywords: options.keywords,
    alternates: {
      canonical: url,
    },
    robots: options.noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title: options.title,
      description: options.description,
      url,
      siteName: SITE_NAME,
      type: options.type ?? "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: options.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    slogan: SITE_TAGLINE,
    url: siteUrl,
    logo: `${siteUrl}/images/shopvanta-logo.jpg`,
    hasMap: GOOGLE_BUSINESS_PROFILE_URL,
    sameAs: [
      FACEBOOK_PROFILE_URL,
      INSTAGRAM_PROFILE_URL,
      "https://wa.me/917202011313",
      GOOGLE_BUSINESS_PROFILE_URL,
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Khorasa Gir, Ta. Madiya Hatina",
      addressLocality: "Junagadh",
      addressRegion: "Gujarat",
      postalCode: "362255",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-7202011313",
      contactType: "customer service",
      url: `${siteUrl}/contact`,
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
  };
}

export function buildLocalBusinessJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${siteUrl}/#localbusiness`,
    name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    url: siteUrl,
    image: `${siteUrl}/images/shopvanta-logo.jpg`,
    logo: `${siteUrl}/images/shopvanta-logo.jpg`,
    telephone: "+91-7202011313",
    priceRange: "₹₹",
    hasMap: GOOGLE_BUSINESS_PROFILE_URL,
    sameAs: [
      FACEBOOK_PROFILE_URL,
      INSTAGRAM_PROFILE_URL,
      "https://wa.me/917202011313",
      GOOGLE_BUSINESS_PROFILE_URL,
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Khorasa Gir, Ta. Madiya Hatina",
      addressLocality: "Junagadh",
      addressRegion: "Gujarat",
      postalCode: "362255",
      addressCountry: "IN",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "09:00",
        closes: "20:00",
      },
    ],
  };
}

export function buildWebsiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/shop?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildProductJsonLd(
  product: Product,
  category?: Category | null,
  options?: { verifiedReviewCount?: number }
) {
  const price = getEffectivePrice(product.regular_price, product.discount_price);
  const images = (product.images || []).map((img) =>
    img.startsWith("http") ? img : absoluteUrl(img)
  );

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description || product.description,
    image: images,
    sku: product.sku || product.id,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    category: category?.name || "Multi-Category Retail",
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/product/${product.slug}`),
      priceCurrency: "INR",
      price: price.toFixed(2),
      availability:
        product.stock_quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  const hasVerifiedReviews =
    options?.verifiedReviewCount !== undefined
      ? options.verifiedReviewCount > 0
      : product.rating_count > 0;

  if (hasVerifiedReviews && product.rating_count > 0 && product.rating_avg > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(product.rating_avg).toFixed(1),
      reviewCount:
        options?.verifiedReviewCount !== undefined
          ? options.verifiedReviewCount
          : product.rating_count,
    };
  }

  return schema;
}

export function buildBlogPostingJsonLd(post: BlogPost) {
  const imageUrl = post.featured_image
    ? post.featured_image.startsWith("http")
      ? post.featured_image
      : absoluteUrl(post.featured_image)
    : absoluteUrl("/images/og-default.jpg");

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: [imageUrl],
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    author: {
      "@type": "Person",
      name: post.author_name,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/images/shopvanta-logo.jpg"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/blog/${post.slug}`),
    },
  };
}

export function buildFaqJsonLd(
  items: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
