import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_REVIEWS,
} from "@/lib/seed-fallback";
import { getEffectivePrice } from "@/lib/pricing";
import type { Category, Product, ProductReview } from "@/types/database";

export interface ProductQueryFilters {
  categorySlug?: string;
  query?: string;
  featured?: boolean;
  trending?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  onSale?: boolean;
  inStock?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "price-asc" | "price-desc" | "newest" | "rating";
  limit?: number;
  includeInactive?: boolean;
}

function normalizeProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    sku: row.sku ? String(row.sku) : null,
    short_description: String(row.short_description ?? ""),
    description: String(row.description ?? ""),
    regular_price: Number(row.regular_price ?? 0),
    discount_price:
      row.discount_price !== null && row.discount_price !== undefined
        ? Number(row.discount_price)
        : null,
    category_id: row.category_id ? String(row.category_id) : null,
    category: (row.category as Category | null) ?? null,
    images: Array.isArray(row.images) ? row.images.map(String) : [],
    stock_quantity: Number(row.stock_quantity ?? 0),
    is_featured: Boolean(row.is_featured),
    is_trending: Boolean(row.is_trending),
    is_bestseller: Boolean(row.is_bestseller),
    is_new_arrival: Boolean(row.is_new_arrival),
    is_active: row.is_active !== false,
    rating_avg: Number(row.rating_avg ?? 0),
    rating_count: Number(row.rating_count ?? 0),
    meta_title: row.meta_title ? String(row.meta_title) : null,
    meta_description: row.meta_description ? String(row.meta_description) : null,
    created_at: row.created_at ? String(row.created_at) : undefined,
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function applyClientSideFilters(
  products: Product[],
  filters: ProductQueryFilters
): Product[] {
  let result = products.slice();

  if (!filters.includeInactive) {
    result = result.filter((p) => p.is_active);
  }
  if (filters.categorySlug) {
    result = result.filter((p) => p.category?.slug === filters.categorySlug);
  }
  if (filters.query && filters.query.trim()) {
    const q = filters.query.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.category?.name.toLowerCase().includes(q) ?? false) ||
        (p.sku?.toLowerCase().includes(q) ?? false)
    );
  }
  if (filters.featured) result = result.filter((p) => p.is_featured);
  if (filters.trending) result = result.filter((p) => p.is_trending);
  if (filters.bestseller) result = result.filter((p) => p.is_bestseller);
  if (filters.newArrival) result = result.filter((p) => p.is_new_arrival);
  if (filters.onSale) {
    result = result.filter(
      (p) => p.discount_price !== null && p.discount_price < p.regular_price
    );
  }
  if (filters.inStock) {
    result = result.filter((p) => p.stock_quantity > 0);
  }
  if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
    result = result.filter(
      (p) => getEffectivePrice(p.regular_price, p.discount_price) >= filters.minPrice!
    );
  }
  if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
    result = result.filter(
      (p) => getEffectivePrice(p.regular_price, p.discount_price) <= filters.maxPrice!
    );
  }

  switch (filters.sort) {
    case "price-asc":
      result.sort(
        (a, b) =>
          getEffectivePrice(a.regular_price, a.discount_price) -
          getEffectivePrice(b.regular_price, b.discount_price)
      );
      break;
    case "price-desc":
      result.sort(
        (a, b) =>
          getEffectivePrice(b.regular_price, b.discount_price) -
          getEffectivePrice(a.regular_price, a.discount_price)
      );
      break;
    case "newest":
      result.sort((a, b) =>
        (b.created_at ?? "").localeCompare(a.created_at ?? "")
      );
      break;
    case "rating":
      result.sort((a, b) => b.rating_avg - a.rating_avg);
      break;
    case "featured":
    default:
      result.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
      break;
  }

  if (filters.limit && filters.limit > 0) {
    result = result.slice(0, filters.limit);
  }

  return result;
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_CATEGORIES;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return FALLBACK_CATEGORIES;

  const [{ data: categories, error }, { data: productRows }] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("products")
      .select("category_id")
      .eq("is_active", true),
  ]);

  if (error || !categories) {
    console.error("Failed to fetch categories:", error?.message);
    throw new Error(
      `Failed to fetch categories: ${error?.message ?? "No data returned"}`
    );
  }

  const counts = new Map<string, number>();
  for (const row of productRows ?? []) {
    if (row.category_id) {
      counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
    }
  }

  return categories.map((cat) => ({
    ...cat,
    product_count: counts.get(cat.id) ?? 0,
  }));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_CATEGORIES.find((c) => c.slug === slug) ?? null;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase client unavailable while fetching category");
  }

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch category:", error.message);
    throw new Error(`Failed to fetch category "${slug}": ${error.message}`);
  }

  return data;
}

export async function getProducts(
  filters: ProductQueryFilters = {}
): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return applyClientSideFilters(FALLBACK_PRODUCTS, filters);
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase client unavailable while fetching products");
  }

  let query = supabase
    .from("products")
    .select("*, category:categories(*)")
    .order("created_at", { ascending: false });

  if (!filters.includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error || !data) {
    console.error("Failed to fetch products:", error?.message);
    throw new Error(
      `Failed to fetch products: ${error?.message ?? "No data returned"}`
    );
  }

  const normalized = data.map((row) =>
    normalizeProduct(row as Record<string, unknown>)
  );

  return applyClientSideFilters(normalized, filters);
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  reviews: ProductReview[];
  relatedProducts: Product[];
}> {
  if (!isSupabaseConfigured()) {
    const product =
      FALLBACK_PRODUCTS.find((p) => p.slug === slug && p.is_active) ?? null;
    if (!product) return { product: null, reviews: [], relatedProducts: [] };

    const reviews = FALLBACK_REVIEWS.filter((r) => r.product_id === product.id);
    const relatedProducts = FALLBACK_PRODUCTS.filter(
      (p) =>
        p.is_active &&
        p.id !== product.id &&
        p.category_id === product.category_id
    ).slice(0, 4);

    return { product, reviews, relatedProducts };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase client unavailable while fetching product");
  }

  const { data: productRow, error } = await supabase
    .from("products")
    .select("*, category:categories(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch product:", error.message);
    throw new Error(`Failed to fetch product "${slug}": ${error.message}`);
  }

  if (!productRow) {
    return { product: null, reviews: [], relatedProducts: [] };
  }

  const product = normalizeProduct(productRow as Record<string, unknown>);

  const [{ data: reviewRows }, { data: relatedRows }] = await Promise.all([
    supabase
      .from("product_reviews")
      .select("*")
      .eq("product_id", product.id)
      .order("created_at", { ascending: false }),
    product.category_id
      ? supabase
          .from("products")
          .select("*, category:categories(*)")
          .eq("category_id", product.category_id)
          .eq("is_active", true)
          .neq("id", product.id)
          .limit(4)
      : Promise.resolve({ data: [] }),
  ]);

  return {
    product,
    reviews: (reviewRows as ProductReview[]) ?? [],
    relatedProducts: (relatedRows ?? []).map((r) =>
      normalizeProduct(r as Record<string, unknown>)
    ),
  };
}
