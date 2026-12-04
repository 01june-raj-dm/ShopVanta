import { NextResponse } from "next/server";
import { getBlogPosts } from "@/lib/db/blog";
import { getCategories, getProducts } from "@/lib/db/catalog";
import { getSiteUrl } from "@/lib/seo";
import { buildSitemapEntries, renderSitemapXml } from "@/lib/sitemap";

export const revalidate = 300;

const SITEMAP_HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control":
    "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
  "X-Content-Type-Options": "nosniff",
};

async function generateSitemapXml(): Promise<string> {
  const baseUrl = getSiteUrl();
  const [categories, products, posts] = await Promise.all([
    getCategories().catch(() => []),
    getProducts().catch(() => []),
    getBlogPosts().catch(() => []),
  ]);
  const entries = buildSitemapEntries({ baseUrl, categories, products, posts });
  return renderSitemapXml(entries);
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
