import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getCategoryBySlug, getProducts } from "@/lib/db/catalog";
import { getCategorySeoGuide } from "@/lib/category-guides";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CatalogFilters } from "@/components/storefront/CatalogFilters";
import { ProductCard } from "@/components/storefront/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return buildMetadata({
      title: "Category Not Found",
      description: "Requested product category could not be found.",
      path: `/category/${slug}`,
      noIndex: true,
    });
  }

  const hasFilterParams = Boolean(
    sp.q ||
      sp.minPrice ||
      sp.maxPrice ||
      sp.onSale === "true" ||
      sp.inStock === "true" ||
      (typeof sp.sort === "string" && sp.sort !== "featured")
  );
  const guide = getCategorySeoGuide(category.slug);

  return buildMetadata({
    title: guide?.metaTitle || `${category.name} — Shop Online`,
    description: guide?.metaDescription || category.description,
    path: `/category/${category.slug}`,
    image: category.image_url,
    noIndex: hasFilterParams,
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

  const guide = getCategorySeoGuide(category.slug);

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

      {guide && (
        <section className="rounded-3xl border border-neutral-200 bg-neutral-50 p-6 sm:p-10 space-y-6">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              {category.name} Buying Guide
            </span>
            <h2 className="font-display text-2xl font-extrabold text-neutral-950">
              {guide.guideHeading}
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">
              {guide.guideIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {guide.buyingTips.map((tip) => (
              <div
                key={tip.title}
                className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-1.5"
              >
                <h3 className="font-display text-sm font-bold text-neutral-950">
                  {tip.title}
                </h3>
                <p className="text-xs leading-relaxed text-neutral-600">
                  {tip.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5 text-xs sm:text-sm">
            <Link
              href={`/blog/${guide.relatedBlog.slug}`}
              className="font-bold text-orange-600 hover:underline"
            >
              Read Guide: {guide.relatedBlog.title}
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-neutral-500">Related Departments:</span>
              {guide.relatedCategories.map((relCat) => (
                <Link
                  key={relCat.slug}
                  href={`/category/${relCat.slug}`}
                  className="rounded-full border border-neutral-300 bg-white px-3.5 py-1 text-xs font-semibold text-neutral-900 hover:border-orange-500 hover:text-orange-600 transition-colors"
                >
                  {relCat.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
