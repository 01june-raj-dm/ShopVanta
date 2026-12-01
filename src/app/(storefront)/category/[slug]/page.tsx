import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getCategoryBySlug, getProducts } from "@/lib/db/catalog";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CatalogFilters } from "@/components/storefront/CatalogFilters";
import { ProductCard } from "@/components/storefront/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return buildMetadata({
      title: "Category Not Found",
      description: "Requested product category could not be found.",
      path: `/category/${slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: `${category.name} — Shop Online`,
    description: category.description,
    path: `/category/${category.slug}`,
    image: category.image_url,
  });
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const q = typeof sp.q === "string" ? sp.q : undefined;
  const minPriceStr = typeof sp.minPrice === "string" ? sp.minPrice : undefined;
  const maxPriceStr = typeof sp.maxPrice === "string" ? sp.maxPrice : undefined;
  const onSale = sp.onSale === "true";
  const inStock = sp.inStock === "true";
  const sort =
    typeof sp.sort === "string" &&
    ["featured", "price-asc", "price-desc", "newest", "rating"].includes(sp.sort)
      ? (sp.sort as "featured" | "price-asc" | "price-desc" | "newest" | "rating")
      : "featured";

  const products = await getProducts({
    categorySlug: category.slug,
    query: q,
    minPrice: minPriceStr ? Number(minPriceStr) : undefined,
    maxPrice: maxPriceStr ? Number(maxPriceStr) : undefined,
    onSale,
    inStock,
    sort,
  });

  const breadcrumbData = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
    { name: category.name, path: `/category/${category.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <JsonLd data={breadcrumbData} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-500">
        <Link href="/" className="hover:text-orange-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="hover:text-orange-600">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-neutral-950">{category.name}</span>
      </nav>

      {/* Category Hero */}
      <div className="grid grid-cols-1 items-center gap-6 rounded-3xl bg-neutral-950 p-8 text-white sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3">
          <span className="inline-flex rounded-full bg-orange-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-400">
            Category Collection
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {category.name}
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-neutral-300">
            {category.description}
          </p>
        </div>
        {category.image_url && (
          <div className="lg:col-span-4 flex justify-end">
            <img
              src={category.image_url}
              alt={category.name}
              className="h-44 w-full max-w-xs rounded-2xl object-cover border border-neutral-800"
            />
          </div>
        )}
      </div>

      {/* Filters */}
      <CatalogFilters
        initialValues={{
          q,
          minPrice: minPriceStr,
          maxPrice: maxPriceStr,
          onSale,
          inStock,
          sort,
        }}
      />

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
          <h2 className="font-display text-lg font-bold text-neutral-950">
            No products matched your filters in {category.name}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Adjust your price or search criteria to see all available products.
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
