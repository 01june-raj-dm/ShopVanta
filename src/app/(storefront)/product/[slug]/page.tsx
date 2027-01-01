import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getProductBySlug } from "@/lib/db/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  buildBreadcrumbJsonLd,
  buildMetadata,
  buildProductJsonLd,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";
import { ProductCard } from "@/components/storefront/ProductCard";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) {
    return buildMetadata({
      title: "Product Not Found",
      description: "The requested product could not be found.",
      path: `/product/${slug}`,
      noIndex: true,
    });
  }

  const title = product.meta_title || product.name;
  const rawDescription =
    product.meta_description || product.short_description || product.description;
  const description =
    rawDescription.length >= 110
      ? rawDescription
      : `${product.name}${product.category ? ` in ${product.category.name}` : ""} at ShopVanta. ${rawDescription} Fast Pan-India delivery & secure checkout.`;

  return buildMetadata({
    title,
    description,
    path: `/product/${product.slug}`,
    image: product.images[0],
    absoluteTitle: title.toLowerCase().includes("shopvanta"),
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, reviews, relatedProducts } = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    ...(product.category
      ? [
          {
            name: product.category.name,
            path: `/category/${product.category.slug}`,
          },
        ]
      : [{ name: "Shop", path: "/shop" }]),
    { name: product.name, path: `/product/${product.slug}` },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-16">
      <JsonLd
        data={buildProductJsonLd(product, product.category, {
          verifiedReviewCount: isSupabaseConfigured() ? reviews.length : 0,
        })}
      />
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbItems)} />

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500"
      >
        <Link href="/" className="hover:text-orange-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {product.category ? (
          <>
            <Link
              href={`/category/${product.category.slug}`}
              className="hover:text-orange-600"
            >
              {product.category.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        ) : (
          <>
            <Link href="/shop" className="hover:text-orange-600">
              Shop
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="font-semibold text-neutral-950">{product.name}</span>
      </nav>

      <ProductDetailClient
        product={product}
        initialReviews={reviews}
      />

      {relatedProducts.length > 0 && (
        <section className="border-t border-neutral-200 pt-12 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-extrabold text-neutral-950">
              Related Products
            </h2>
            {product.category && (
              <Link
                href={`/category/${product.category.slug}`}
                className="text-sm font-bold text-orange-600 hover:underline"
              >
                Explore {product.category.name}
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
