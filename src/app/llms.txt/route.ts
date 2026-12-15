import { NextResponse } from "next/server";
import { getEffectivePrice, formatPrice } from "@/lib/pricing";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/seo";
import { loadLlmsCatalogData, resolveSitemapBaseUrl } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

const LLMS_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control":
    "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
  "X-Content-Type-Options": "nosniff",
};

async function generateLlmsTxt(): Promise<{
  body: string;
  source: "supabase" | "fallback";
}> {
  const baseUrl = resolveSitemapBaseUrl();
  const { categories, products, posts, source } = await loadLlmsCatalogData();

  const lines: string[] = [
    `# ${SITE_NAME}`,
    `> ${SITE_TAGLINE}`,
    "",
    `${SITE_NAME} is a modern multi-category Indian e-commerce storefront featuring curated Men's Fashion, Women's Fashion, Electronics, Beauty & Personal Care, Home & Living, Shoes & Footwear, Accessories, and Kids Collection.`,
    "",
    "Purpose: Help shoppers discover and purchase curated lifestyle products across 8 departments with transparent INR pricing, fast Pan-India delivery, Razorpay encrypted payments, Cash on Delivery (COD), and 14-day hassle-free returns.",
    "",
    "## Core Pages",
    `- [Home](${baseUrl}/): Storefront showcase with featured, trending, best-selling, and discounted products.`,
    `- [Shop Catalog](${baseUrl}/shop): Full searchable and filterable multi-category catalog.`,
    `- [All Categories](${baseUrl}/categories): Directory of all ${categories.length} product categories.`,
    `- [Editorial Blog](${baseUrl}/blog): Product buying guides, fashion tips, skincare routines, and home living ideas.`,
    `- [About Us](${baseUrl}/about): Company story, mission, vision, and quality standards.`,
    `- [Contact Us](${baseUrl}/contact): Customer support form, office details, and social channels.`,
    `- [Shipping Policy](${baseUrl}/shipping-policy): Free delivery on orders ₹999+ and 24-hour dispatch benchmarks.`,
    `- [Returns & Refund Policy](${baseUrl}/returns-policy): 14-day hassle-free returns and refund timelines.`,
    `- [Privacy Policy](${baseUrl}/privacy-policy): Customer data protection, Razorpay security, and cookie preferences.`,
    `- [Terms & Conditions](${baseUrl}/terms): Storefront usage, pricing, and governing terms.`,
    "",
    "## Product Categories",
    ...categories.map(
      (cat) => `- [${cat.name}](${baseUrl}/category/${cat.slug}): ${cat.description}`
    ),
    "",
    "## Featured & Popular Products",
    ...products.slice(0, 20).map((prod) => {
      const price = formatPrice(
        getEffectivePrice(prod.regular_price, prod.discount_price)
      );
      return `- [${prod.name}](${baseUrl}/product/${prod.slug}) (${price}): ${prod.short_description}`;
    }),
    "",
    "## Latest Editorial Articles",
    ...posts
      .slice(0, 10)
      .map(
        (post) => `- [${post.title}](${baseUrl}/blog/${post.slug}): ${post.excerpt}`
      ),
    "",
  ];

  return { body: lines.join("\n"), source };
}

function logLlmsRequest(
  method: string,
  status: number,
  startedAt: number,
  source: "supabase" | "fallback"
) {
  console.info(
    JSON.stringify({
      event: "llms_request",
      method,
      path: "/llms.txt",
      status,
      durationMs: Number((performance.now() - startedAt).toFixed(2)),
      source,
    })
  );
}

export async function GET() {
  const startedAt = performance.now();
  const { body, source } = await generateLlmsTxt();
  logLlmsRequest("GET", 200, startedAt, source);

  return new NextResponse(body, {
    status: 200,
    headers: {
      ...LLMS_HEADERS,
      "Content-Length": String(Buffer.byteLength(body, "utf8")),
    },
  });
}

export async function HEAD() {
  const startedAt = performance.now();
  const { body, source } = await generateLlmsTxt();
  logLlmsRequest("HEAD", 200, startedAt, source);

  return new NextResponse(null, {
    status: 200,
    headers: {
      ...LLMS_HEADERS,
      "Content-Length": String(Buffer.byteLength(body, "utf8")),
    },
  });
}
