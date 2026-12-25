import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/db/catalog";
import { buildMetadata } from "@/lib/seo";
import { CatalogFilters } from "@/components/storefront/CatalogFilters";
import { ProductCard } from "@/components/storefront/ProductCard";

export const dynamic = "force-dynamic";

function parseNonNegativeNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilterParams = Boolean(
    sp.q ||
      sp.category ||
      sp.minPrice ||
      sp.maxPrice ||
      sp.onSale === "true" ||
      sp.inStock === "true" ||
      (typeof sp.sort === "string" && sp.sort !== "featured")
  );

  return buildMetadata({
    title: "Shop All Fashion, Electronics & Lifestyle",
    description:
      "Browse the complete ShopVanta catalog across Men's & Women's Fashion, Electronics, Beauty, Home & Living, Footwear, Accessories, and Kids Collection.",
    path: "/shop",
    noIndex: hasFilterParams,
  });
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const minPriceStr = typeof sp.minPrice === "string" ? sp.minPrice : undefined;
  const maxPriceStr = typeof sp.maxPrice === "string" ? sp.maxPrice : undefined;
  const onSale = sp.onSale === "true";
  const inStock = sp.inStock === "true";
  const sort =
    typeof sp.sort === "string" &&
    ["featured", "price-asc", "price-desc", "newest", "rating"].includes(sp.sort)
      ? (sp.sort as "featured" | "price-asc" | "price-desc" | "newest" | "rating")
      : "featured";

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({
      query: q,
      categorySlug: category,
      minPrice: parseNonNegativeNumber(minPriceStr),
      maxPrice: parseNonNegativeNumber(maxPriceStr),
      onSale,
      inStock,
      sort,
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-neutral-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          ShopVanta Storefront
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          {q ? `Search results for "${q}"` : "Shop All Products"}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Showing {products.length} {products.length === 1 ? "product" : "products"} across our curated multi-category collection.
        </p>
      </div>

      <CatalogFilters
        categories={categories}
        showCategoryFilter
        initialValues={{
          q,
          category,
          minPrice: minPriceStr,
          maxPrice: maxPriceStr,
          onSale,
          inStock,
          sort,
        }}
      />

      {products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
          <h2 className="font-display text-lg font-bold text-neutral-950">
            No matching products found
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Try clearing your price range or keyword filter to discover more items.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
