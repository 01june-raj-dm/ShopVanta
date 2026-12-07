import type { BlogPost, Category, Product } from "@/types/database";

export interface SitemapEntry {
  url: string;
  lastModified: string;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
}

export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function toValidIsoDate(
  value: string | Date | undefined | null,
  fallback: Date
): string {
  if (!value) return fallback.toISOString();
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime())
    ? fallback.toISOString()
    : parsed.toISOString();
}

export function buildSitemapEntries({
  baseUrl,
  categories,
  products,
  posts,
  now = new Date(),
}: {
  baseUrl: string;
  categories: Category[];
  products: Product[];
  posts: BlogPost[];
  now?: Date;
}): SitemapEntry[] {
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const fallbackIso = now.toISOString();

  const staticRoutes: SitemapEntry[] = [
    { url: normalizedBase, lastModified: fallbackIso, changeFrequency: "daily", priority: 1 },
    { url: `${normalizedBase}/shop`, lastModified: fallbackIso, changeFrequency: "daily", priority: 0.9 },
    { url: `${normalizedBase}/categories`, lastModified: fallbackIso, changeFrequency: "weekly", priority: 0.85 },
    { url: `${normalizedBase}/blog`, lastModified: fallbackIso, changeFrequency: "weekly", priority: 0.8 },
    { url: `${normalizedBase}/about`, lastModified: fallbackIso, changeFrequency: "monthly", priority: 0.6 },
    { url: `${normalizedBase}/contact`, lastModified: fallbackIso, changeFrequency: "monthly", priority: 0.6 },
    { url: `${normalizedBase}/privacy-policy`, lastModified: fallbackIso, changeFrequency: "yearly", priority: 0.4 },
    { url: `${normalizedBase}/terms`, lastModified: fallbackIso, changeFrequency: "yearly", priority: 0.4 },
    { url: `${normalizedBase}/shipping-policy`, lastModified: fallbackIso, changeFrequency: "monthly", priority: 0.5 },
    { url: `${normalizedBase}/returns-policy`, lastModified: fallbackIso, changeFrequency: "monthly", priority: 0.5 },
  ];

  const categoryRoutes: SitemapEntry[] = categories.map((cat) => ({
    url: `${normalizedBase}/category/${cat.slug}`,
    lastModified: toValidIsoDate(cat.updated_at || cat.created_at, now),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const productRoutes: SitemapEntry[] = products.map((prod) => ({
    url: `${normalizedBase}/product/${prod.slug}`,
    lastModified: toValidIsoDate(prod.updated_at || prod.created_at, now),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const blogRoutes: SitemapEntry[] = posts.map((post) => ({
    url: `${normalizedBase}/blog/${post.slug}`,
    lastModified: toValidIsoDate(
      post.updated_at || post.published_at || post.created_at,
      now
    ),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...blogRoutes];
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (entry) =>
        `<url>\n` +
        `<loc>${escapeXml(entry.url)}</loc>\n` +
        `<lastmod>${escapeXml(entry.lastModified)}</lastmod>\n` +
        `<changefreq>${entry.changeFrequency}</changefreq>\n` +
        `<priority>${entry.priority}</priority>\n` +
        `</url>`
    )
    .join("\n");

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${urls}\n` +
    `</urlset>\n`
  );
}
