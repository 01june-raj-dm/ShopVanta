import { createClient } from "@supabase/supabase-js";
import {
  FALLBACK_BLOG_POSTS,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
} from "@/lib/seed-fallback";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config";
import type { BlogPost, Category, Product } from "@/types/database";

export const PRODUCTION_SITE_URL = "https://shopvanta.onrender.com";

export const ROBOTS_TXT_BODY = [
  "User-agent: *",
  "Allow: /",
  "",
  "Disallow: /admin",
  "Disallow: /admin.html",
  "Disallow: /cart",
  "Disallow: /cart.html",
  "Disallow: /checkout",
  "Disallow: /checkout.html",
  "Disallow: /*?*search=",
  "Disallow: /*?*sort=",
  "Disallow: /*?*filter=",
  "",
  "Sitemap: https://shopvanta.onrender.com/sitemap.xml",
  "",
].join("\n");

const BLOCKED_PATH_PREFIXES = [
  "/admin",
  "/api",
  "/checkout",
  "/account",
  "/cart",
  "/login",
  "/register",
];

const DB_TIMEOUT_MS = 3000;
export const DEFAULT_STATIC_LASTMOD = "2026-11-20T10:00:00.000Z";
const DEFAULT_STATIC_DATE = new Date(DEFAULT_STATIC_LASTMOD);

export interface SitemapEntry {
  url: string;
  lastModified: string;
  changeFrequency:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority: number;
}

export interface SitemapCatalogData {
  categories: Pick<Category, "slug" | "created_at" | "updated_at">[];
  products: Pick<Product, "slug" | "is_active" | "created_at" | "updated_at">[];
  posts: Pick<
    BlogPost,
    "slug" | "is_published" | "published_at" | "created_at" | "updated_at"
  >[];
  source: "supabase" | "fallback";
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

export function getLatestIsoDate(
  values: (string | Date | undefined | null)[],
  fallback: Date
): string {
  let latestMs = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    if (!value) continue;
    const parsed = value instanceof Date ? value : new Date(value);
    const ms = parsed.getTime();
    if (!Number.isNaN(ms) && ms > latestMs) {
      latestMs = ms;
    }
  }
  return Number.isFinite(latestMs)
    ? new Date(latestMs).toISOString()
    : fallback.toISOString();
}

export function normalizeHttpsBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (!trimmed) return PRODUCTION_SITE_URL;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    if (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "0.0.0.0"
    ) {
      return PRODUCTION_SITE_URL;
    }
    parsed.protocol = "https:";
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "");
  } catch {
    return PRODUCTION_SITE_URL;
  }
}

export function resolveSitemapBaseUrl(): string {
  const candidate =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.RENDER_EXTERNAL_URL?.trim() ||
    process.env.URL?.trim() ||
    PRODUCTION_SITE_URL;
  return normalizeHttpsBaseUrl(candidate);
}

export function isPublicSitemapPath(pathname: string): boolean {
  const normalized = pathname.trim().toLowerCase();
  return !BLOCKED_PATH_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Sitemap query timed out after ${ms}ms`));
    }, ms);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export async function loadSitemapCatalogData(): Promise<SitemapCatalogData> {
  const fallback: SitemapCatalogData = {
    categories: FALLBACK_CATEGORIES,
    products: FALLBACK_PRODUCTS,
    posts: FALLBACK_BLOG_POSTS,
    source: "fallback",
  };

  if (!isSupabaseConfigured()) {
    return fallback;
  }

  try {
    const { url, anonKey } = getSupabaseEnv();
    const supabase = createClient(url, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const [categoriesRes, productsRes, postsRes] = await withTimeout(
      Promise.all([
        supabase
          .from("categories")
          .select("slug, created_at, updated_at")
          .order("display_order", { ascending: true })
          .order("name", { ascending: true }),
        supabase
          .from("products")
          .select("slug, is_active, created_at, updated_at")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
        supabase
          .from("blog_posts")
          .select("slug, is_published, published_at, created_at, updated_at")
          .eq("is_published", true)
          .order("published_at", { ascending: false }),
      ]),
      DB_TIMEOUT_MS
    );

    const hasCategories = !categoriesRes.error && Array.isArray(categoriesRes.data);
    const hasProducts = !productsRes.error && Array.isArray(productsRes.data);
    const hasPosts = !postsRes.error && Array.isArray(postsRes.data);

    return {
      categories: hasCategories ? categoriesRes.data : fallback.categories,
      products: hasProducts ? productsRes.data : fallback.products,
      posts: hasPosts ? postsRes.data : fallback.posts,
      source: hasCategories && hasProducts && hasPosts ? "supabase" : "fallback",
    };
  } catch (err) {
    console.error("Sitemap DB fetch failed; using fallback catalog:", err);
    return fallback;
  }
}

export function buildSitemapEntries({
  baseUrl,
  categories,
  products,
  posts,
  now = DEFAULT_STATIC_DATE,
}: {
  baseUrl: string;
  categories: Pick<Category, "slug" | "created_at" | "updated_at">[];
  products: Pick<Product, "slug" | "is_active" | "created_at" | "updated_at">[];
  posts: Pick<
    BlogPost,
    "slug" | "is_published" | "published_at" | "created_at" | "updated_at"
  >[];
  now?: Date;
}): SitemapEntry[] {
  const normalizedBase = normalizeHttpsBaseUrl(baseUrl);
  const fallbackIso = now.toISOString();

  const categoryTimestamps = categories.map((c) => c.updated_at || c.created_at);
  const productTimestamps = products
    .filter((p) => p.is_active !== false)
    .map((p) => p.updated_at || p.created_at);
  const postTimestamps = posts
    .filter((p) => p.is_published !== false)
    .map((p) => p.updated_at || p.published_at || p.created_at);

  const categoriesLastMod = getLatestIsoDate(categoryTimestamps, now);
  const productsLastMod = getLatestIsoDate(productTimestamps, now);
  const blogLastMod = getLatestIsoDate(postTimestamps, now);
  const catalogLastMod = getLatestIsoDate(
    [...categoryTimestamps, ...productTimestamps],
    now
  );

  const staticRoutes: SitemapEntry[] = [
    {
      url: `${normalizedBase}/`,
      lastModified: catalogLastMod,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${normalizedBase}/shop`,
      lastModified: productsLastMod,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${normalizedBase}/categories`,
      lastModified: categoriesLastMod,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${normalizedBase}/blog`,
      lastModified: blogLastMod,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${normalizedBase}/about`,
      lastModified: fallbackIso,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${normalizedBase}/contact`,
      lastModified: fallbackIso,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${normalizedBase}/privacy-policy`,
      lastModified: fallbackIso,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${normalizedBase}/terms`,
      lastModified: fallbackIso,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${normalizedBase}/shipping-policy`,
      lastModified: fallbackIso,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${normalizedBase}/returns-policy`,
      lastModified: fallbackIso,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const categoryRoutes: SitemapEntry[] = categories
    .filter((cat) => Boolean(cat.slug?.trim()))
    .map((cat) => ({
      url: `${normalizedBase}/category/${encodeURIComponent(cat.slug.trim())}`,
      lastModified: toValidIsoDate(cat.updated_at || cat.created_at, now),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));

  const productRoutes: SitemapEntry[] = products
    .filter((prod) => prod.is_active !== false && Boolean(prod.slug?.trim()))
    .map((prod) => ({
      url: `${normalizedBase}/product/${encodeURIComponent(prod.slug.trim())}`,
      lastModified: toValidIsoDate(prod.updated_at || prod.created_at, now),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

  const blogRoutes: SitemapEntry[] = posts
    .filter((post) => post.is_published !== false && Boolean(post.slug?.trim()))
    .map((post) => ({
      url: `${normalizedBase}/blog/${encodeURIComponent(post.slug.trim())}`,
      lastModified: toValidIsoDate(
        post.updated_at || post.published_at || post.created_at,
        now
      ),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  const seenUrls = new Set<string>();
  const allEntries = [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...blogRoutes,
  ];

  return allEntries.filter((entry) => {
    try {
      const parsed = new URL(entry.url);
      if (parsed.protocol !== "https:") return false;
      if (!isPublicSitemapPath(parsed.pathname)) return false;
    } catch {
      return false;
    }

    if (seenUrls.has(entry.url)) return false;
    seenUrls.add(entry.url);
    return true;
  });
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((entry) => {
      const priority = Number.isInteger(entry.priority)
        ? entry.priority.toFixed(1)
        : String(entry.priority);

      return (
        `  <url>\n` +
        `    <loc>${escapeXml(entry.url)}</loc>\n` +
        `    <lastmod>${escapeXml(entry.lastModified)}</lastmod>\n` +
        `    <changefreq>${entry.changeFrequency}</changefreq>\n` +
        `    <priority>${priority}</priority>\n` +
        `  </url>`
      );
    })
    .join("\n");

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${urls}\n` +
    `</urlset>\n`
  );
}

export interface LlmsCatalogData {
  categories: Category[];
  products: Product[];
  posts: BlogPost[];
  source: "supabase" | "fallback";
}

export async function loadLlmsCatalogData(): Promise<LlmsCatalogData> {
  const fallback: LlmsCatalogData = {
    categories: FALLBACK_CATEGORIES,
    products: FALLBACK_PRODUCTS.filter((p) => p.is_active),
    posts: FALLBACK_BLOG_POSTS.filter((p) => p.is_published),
    source: "fallback",
  };

  if (!isSupabaseConfigured()) {
    return fallback;
  }

  try {
    const { url, anonKey } = getSupabaseEnv();
    const supabase = createClient(url, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const [categoriesRes, productsRes, postsRes] = await withTimeout(
      Promise.all([
        supabase
          .from("categories")
          .select("*")
          .order("display_order", { ascending: true })
          .order("name", { ascending: true }),
        supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(20),
        supabase
          .from("blog_posts")
          .select("*")
          .eq("is_published", true)
          .order("published_at", { ascending: false })
          .limit(10),
      ]),
      DB_TIMEOUT_MS
    );

    const hasCategories =
      !categoriesRes.error && Array.isArray(categoriesRes.data);
    const hasProducts = !productsRes.error && Array.isArray(productsRes.data);
    const hasPosts = !postsRes.error && Array.isArray(postsRes.data);

    return {
      categories: hasCategories
        ? (categoriesRes.data as Category[])
        : fallback.categories,
      products: hasProducts
        ? (productsRes.data as Product[])
        : fallback.products,
      posts: hasPosts ? (postsRes.data as BlogPost[]) : fallback.posts,
      source: hasCategories && hasProducts && hasPosts ? "supabase" : "fallback",
    };
  } catch (err) {
    console.error("llms.txt DB fetch failed; using fallback catalog:", err);
    return fallback;
  }
}