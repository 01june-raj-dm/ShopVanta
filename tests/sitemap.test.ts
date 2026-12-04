import { describe, expect, it } from "vitest";
import {
  buildSitemapEntries,
  escapeXml,
  renderSitemapXml,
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

  it("generates valid UTF-8 sitemap XML containing core, category, product, and blog URLs", () => {
    const entries = buildSitemapEntries({
      baseUrl: "https://shopvanta.onrender.com/",
      categories: FALLBACK_CATEGORIES,
      products: FALLBACK_PRODUCTS,
      posts: FALLBACK_BLOG_POSTS,
      now: new Date("2026-12-04T00:00:00.000Z"),
    });

    const xml = renderSitemapXml(entries);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml).toContain("<loc>https://shopvanta.onrender.com</loc>");
    expect(xml).toContain("<loc>https://shopvanta.onrender.com/shop</loc>");
    expect(xml).toContain(
      `<loc>https://shopvanta.onrender.com/category/${FALLBACK_CATEGORIES[0].slug}</loc>`
    );
    expect(xml).toContain(
      `<loc>https://shopvanta.onrender.com/product/${FALLBACK_PRODUCTS[0].slug}</loc>`
    );
    expect(xml).toContain(
      `<loc>https://shopvanta.onrender.com/blog/${FALLBACK_BLOG_POSTS[0].slug}</loc>`
    );
    expect(entries.length).toBe(
      6 + FALLBACK_CATEGORIES.length + FALLBACK_PRODUCTS.length + FALLBACK_BLOG_POSTS.length
    );
  });
});
