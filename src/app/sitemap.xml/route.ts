import { NextResponse } from "next/server";
import {
  FALLBACK_BLOG_POSTS,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
} from "@/lib/seed-fallback";
import {
  PRODUCTION_SITE_URL,
  buildSitemapEntries,
  loadSitemapCatalogData,
  renderSitemapXml,
  resolveSitemapBaseUrl,
} from "@/lib/sitemap";

export const revalidate = 3600;

const SITEMAP_HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control":
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
  "CDN-Cache-Control": "public, max-age=86400",
  "Cloudflare-CDN-Cache-Control": "public, max-age=86400",
  "X-Content-Type-Options": "nosniff",
};

async function generateSitemapXml(): Promise<string> {
  const baseUrl = resolveSitemapBaseUrl();

  try {
    const { categories, products, posts } = await loadSitemapCatalogData();
    const entries = buildSitemapEntries({ baseUrl, categories, products, posts });
    return renderSitemapXml(entries);
  } catch (err) {
    console.error("Unexpected sitemap generation error; using fallback:", err);
    const entries = buildSitemapEntries({
      baseUrl: PRODUCTION_SITE_URL,
      categories: FALLBACK_CATEGORIES,
      products: FALLBACK_PRODUCTS,
      posts: FALLBACK_BLOG_POSTS,
    });
    return renderSitemapXml(entries);
  }
}

export async function GET() {
  const xml = await generateSitemapXml();
  return new NextResponse(xml, {
    status: 200,
    headers: {
      ...SITEMAP_HEADERS,
      "Content-Length": String(Buffer.byteLength(xml, "utf8")),
    },
  });
}

export async function HEAD() {
  const xml = await generateSitemapXml();
  return new NextResponse(null, {
    status: 200,
    headers: {
      ...SITEMAP_HEADERS,
      "Content-Length": String(Buffer.byteLength(xml, "utf8")),
    },
  });
}
