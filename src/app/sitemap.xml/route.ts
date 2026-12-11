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

export const dynamic = "force-dynamic";

const SITEMAP_HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control":
    "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
  "X-Content-Type-Options": "nosniff",
};

async function generateSitemapXml(): Promise<{
  xml: string;
  urlCount: number;
  source: "supabase" | "fallback";
}> {
  const baseUrl = resolveSitemapBaseUrl();

  try {
    const { categories, products, posts, source } =
      await loadSitemapCatalogData();
    const entries = buildSitemapEntries({ baseUrl, categories, products, posts });
    return {
      xml: renderSitemapXml(entries),
      urlCount: entries.length,
      source,
    };
  } catch (err) {
    console.error("Unexpected sitemap generation error; using fallback:", err);
    const entries = buildSitemapEntries({
      baseUrl: PRODUCTION_SITE_URL,
      categories: FALLBACK_CATEGORIES,
      products: FALLBACK_PRODUCTS,
      posts: FALLBACK_BLOG_POSTS,
    });
    return {
      xml: renderSitemapXml(entries),
      urlCount: entries.length,
      source: "fallback",
    };
  }
}

function logSitemapRequest(
  request: Request | undefined,
  status: number,
  startedAt: number,
  urlCount: number,
  source: "supabase" | "fallback"
) {
  console.info(
    JSON.stringify({
      event: "sitemap_request",
      method: request?.method ?? "GET",
      path: "/sitemap.xml",
      status,
      durationMs: Number((performance.now() - startedAt).toFixed(2)),
      urlCount,
      source,
      userAgent: request?.headers.get("user-agent") ?? "unknown",
    })
  );
}

export async function GET(request?: Request) {
  const startedAt = performance.now();
  const { xml, urlCount, source } = await generateSitemapXml();
  logSitemapRequest(request, 200, startedAt, urlCount, source);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      ...SITEMAP_HEADERS,
      "Content-Length": String(Buffer.byteLength(xml, "utf8")),
    },
  });
}

export async function HEAD(request?: Request) {
  const startedAt = performance.now();
  const { xml, urlCount, source } = await generateSitemapXml();
  logSitemapRequest(request, 200, startedAt, urlCount, source);

  return new NextResponse(null, {
    status: 200,
    headers: {
      ...SITEMAP_HEADERS,
      "Content-Length": String(Buffer.byteLength(xml, "utf8")),
    },
  });
}
