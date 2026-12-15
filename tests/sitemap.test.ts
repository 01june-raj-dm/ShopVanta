import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GET as healthGet, HEAD as healthHead } from "@/app/health/route";
import { GET as llmsGet, HEAD as llmsHead } from "@/app/llms.txt/route";
import { GET as robotsGet, HEAD as robotsHead } from "@/app/robots.txt/route";
import { GET as sitemapGet, HEAD as sitemapHead } from "@/app/sitemap.xml/route";
import {
  PRODUCTION_SITE_URL,
  ROBOTS_TXT_BODY,
  buildSitemapEntries,
  escapeXml,
  loadLlmsCatalogData,
  loadSitemapCatalogData,
  normalizeHttpsBaseUrl,
  renderSitemapXml,
  resolveSitemapBaseUrl,
  toValidIsoDate,
} from "@/lib/sitemap";
import {
  FALLBACK_BLOG_POSTS,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
} from "@/lib/seed-fallback";

describe("XML sitemap generation", () => {
  it("escapes reserved XML characters and handles invalid dates safely", () => {
    expect(escapeXml(`https://shopvanta.onrender.com/shop?a=1&b="2"`)).toBe(
      "https://shopvanta.onrender.com/shop?a=1&amp;b=&quot;2&quot;"
    );

    const fallback = new Date("2026-12-04T00:00:00.000Z");
    expect(toValidIsoDate("not-a-date", fallback)).toBe("2026-12-04T00:00:00.000Z");
    expect(toValidIsoDate("2026-11-20T10:00:00.000Z", fallback)).toBe(
      "2026-11-20T10:00:00.000Z"
    );
  });

  it("enforces HTTPS URLs and falls back away from localhost", () => {
    expect(normalizeHttpsBaseUrl("http://shopvanta.onrender.com/")).toBe(
      PRODUCTION_SITE_URL
    );
    expect(normalizeHttpsBaseUrl("http://localhost:3000")).toBe(
      PRODUCTION_SITE_URL
    );

    const prevSite = process.env.NEXT_PUBLIC_SITE_URL;
    const prevRender = process.env.RENDER_EXTERNAL_URL;
    try {
      delete process.env.NEXT_PUBLIC_SITE_URL;
      process.env.RENDER_EXTERNAL_URL = "http://shopvanta.onrender.com/";
      expect(resolveSitemapBaseUrl()).toBe(PRODUCTION_SITE_URL);
    } finally {
      if (prevSite === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = prevSite;
      if (prevRender === undefined) delete process.env.RENDER_EXTERNAL_URL;
      else process.env.RENDER_EXTERNAL_URL = prevRender;
    }
  });

  it("deduplicates URLs, drops inactive/unpublished/404 entries, and blocks admin/api paths", () => {
    const entries = buildSitemapEntries({
      baseUrl: "http://shopvanta.onrender.com/",
      categories: [
        ...FALLBACK_CATEGORIES,
        FALLBACK_CATEGORIES[0],
        { slug: "   ", created_at: "2026-12-04T00:00:00.000Z" },
      ],
      products: [
        ...FALLBACK_PRODUCTS,
        FALLBACK_PRODUCTS[0],
        { ...FALLBACK_PRODUCTS[0], slug: "inactive-item", is_active: false },
      ],
      posts: [
        ...FALLBACK_BLOG_POSTS,
        FALLBACK_BLOG_POSTS[0],
        { ...FALLBACK_BLOG_POSTS[0], slug: "draft-post", is_published: false },
      ],
      now: new Date("2026-12-04T00:00:00.000Z"),
    });

    const xml = renderSitemapXml(entries);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml).toContain("</urlset>");
    expect(xml).not.toContain("<loc>http://");
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].every((m) => m[1].startsWith("https://"))).toBe(true);
    expect(xml).not.toContain("inactive-item");
    expect(xml).not.toContain("draft-post");
    expect(xml).not.toContain("/admin");
    expect(xml).not.toContain("/api/");
    expect(entries.length).toBe(
      10 + FALLBACK_CATEGORIES.length + FALLBACK_PRODUCTS.length + FALLBACK_BLOG_POSTS.length
    );
  });

  it("serves HTTP 200 valid XML with application/xml from /sitemap.xml route handler without DB", async () => {
    const catalog = await loadSitemapCatalogData();
    expect(catalog.categories.length).toBe(FALLBACK_CATEGORIES.length);
    expect(catalog.source).toBe("fallback");

    const req = new Request("https://shopvanta.onrender.com/sitemap.xml", {
      headers: {
        "user-agent":
          "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      },
    });
    const getRes = await sitemapGet(req);
    expect(getRes.status).toBe(200);
    expect(getRes.headers.get("content-type")).toContain("application/xml");

    const xml = await getRes.text();
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).not.toContain("localhost");
    expect(xml).not.toContain("<loc>http://");
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].every((m) => m[1].startsWith("https://"))).toBe(true);

    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(new Set(locs).size).toBe(locs.length);
    expect(locs.length).toBe(
      10 + FALLBACK_CATEGORIES.length + FALLBACK_PRODUCTS.length + FALLBACK_BLOG_POSTS.length
    );
    expect(locs).toContain("https://shopvanta.onrender.com");
    expect(locs).toContain("https://shopvanta.onrender.com/privacy-policy");
    expect(locs).toContain("https://shopvanta.onrender.com/terms");
    expect(locs).toContain("https://shopvanta.onrender.com/shipping-policy");
    expect(locs).toContain("https://shopvanta.onrender.com/returns-policy");

    for (const product of FALLBACK_PRODUCTS) {
      expect(locs).toContain(`https://shopvanta.onrender.com/product/${product.slug}`);
    }
    for (const category of FALLBACK_CATEGORIES) {
      expect(locs).toContain(`https://shopvanta.onrender.com/category/${category.slug}`);
    }
    for (const post of FALLBACK_BLOG_POSTS) {
      expect(locs).toContain(`https://shopvanta.onrender.com/blog/${post.slug}`);
    }

    const headRes = await sitemapHead(
      new Request("https://shopvanta.onrender.com/sitemap.xml", { method: "HEAD" })
    );
    expect(headRes.status).toBe(200);
    expect(headRes.headers.get("content-type")).toContain("application/xml");
  });

  it("serves HTTP 200 robots.txt, llms.txt, /health, and valid /.well-known/ard.json", async () => {
    expect(fs.existsSync(path.join(process.cwd(), "public", "sitemap.xml"))).toBe(
      false
    );
    expect(
      fs.existsSync(path.join(process.cwd(), "public", "store-sitemap.xml"))
    ).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), "public", "robots.txt"))).toBe(
      false
    );

    const robotsGetRes = await robotsGet(
      new Request("https://shopvanta.onrender.com/robots.txt")
    );
    expect(robotsGetRes.status).toBe(200);
    expect(robotsGetRes.headers.get("content-type")).toContain("text/plain");
    const robotsText = await robotsGetRes.text();
    expect(robotsText).toBe(ROBOTS_TXT_BODY);
    expect(robotsText.trim()).toBe(
      [
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin",
        "Disallow: /api/",
        "Disallow: /account",
        "Disallow: /cart",
        "Disallow: /checkout",
        "Disallow: /login",
        "Disallow: /register",
        "",
        "Sitemap: https://shopvanta.onrender.com/sitemap.xml",
      ].join("\n")
    );

    const robotsHeadRes = await robotsHead(
      new Request("https://shopvanta.onrender.com/robots.txt", { method: "HEAD" })
    );
    expect(robotsHeadRes.status).toBe(200);
    expect(robotsHeadRes.headers.get("content-type")).toContain("text/plain");

    const llmsCatalog = await loadLlmsCatalogData();
    expect(llmsCatalog.source).toBe("fallback");

    const llmsGetRes = await llmsGet();
    expect(llmsGetRes.status).toBe(200);
    expect(llmsGetRes.headers.get("content-type")).toContain("text/plain");
    const llmsText = await llmsGetRes.text();
    expect(llmsText.startsWith("# ShopVanta\n")).toBe(true);
    expect(llmsText).not.toContain("localhost");
    expect(llmsText).toContain("https://shopvanta.onrender.com/about");
    expect(llmsText).toContain("https://shopvanta.onrender.com/contact");
    expect(llmsText).toContain("https://shopvanta.onrender.com/category/mens-fashion");

    const llmsHeadRes = await llmsHead();
    expect(llmsHeadRes.status).toBe(200);
    expect(llmsHeadRes.headers.get("content-type")).toContain("text/plain");

    const ardPath = path.join(process.cwd(), "public", ".well-known", "ard.json");
    expect(fs.existsSync(ardPath)).toBe(true);
    const ardManifest = JSON.parse(fs.readFileSync(ardPath, "utf8")) as {
      specVersion: string;
      host: { displayName: string; identifier: string };
      entries: unknown[];
    };
    expect(Array.isArray(ardManifest.entries)).toBe(true);
    expect(ardManifest.entries).toEqual([]);
    expect(ardManifest.host.identifier).toBe("shopvanta.onrender.com");

    const healthGetRes = await healthGet();
    expect(healthGetRes.status).toBe(200);
    const healthJson = await healthGetRes.json();
    expect(healthJson.status).toBe("ok");
    expect(healthJson.service).toBe("shopvanta");

    const healthHeadRes = await healthHead();
    expect(healthHeadRes.status).toBe(200);

    const bingAuth = fs.readFileSync(
      path.join(process.cwd(), "public", "BingSiteAuth.xml"),
      "utf8"
    );
    expect(bingAuth).toContain("<user>C55B4D2AB39CDA99D13A0B585C637302</user>");

    const yandexAuth = fs.readFileSync(
      path.join(process.cwd(), "public", "yandex_4ee308880fdbfe06.html"),
      "utf8"
    );
    expect(yandexAuth).toContain("Verification: 4ee308880fdbfe06");
  });
});