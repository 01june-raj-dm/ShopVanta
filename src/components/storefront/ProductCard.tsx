"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import {
  formatPrice,
  getDiscountPercentage,
  getEffectivePrice,
} from "@/lib/pricing";
import type { Product } from "@/types/database";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  const effectivePrice = getEffectivePrice(
    product.regular_price,
    product.discount_price
  );
  const discountPct = getDiscountPercentage(
    product.regular_price,
    product.discount_price
  );
  const primaryImage = product.images[0] || "/images/og-default.jpg";
  const secondaryImage = product.images[1] || null;
  const outOfStock = product.stock_quantity <= 0;

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: primaryImage,
      categoryName: product.category?.name,
      regularPrice: product.regular_price,
      discountPrice: product.discount_price,
      stockQuantity: product.stock_quantity,
    });
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-xl">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden bg-neutral-50"
      >
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          unoptimized={!isOptimizableImageSrc(primaryImage)}
          className={`object-cover transition-all duration-500 ${
            secondaryImage
              ? "group-hover:opacity-0 group-hover:scale-105"
              : "group-hover:scale-105"
          }`}
        />
        {secondaryImage && (
          <Image
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            unoptimized={!isOptimizableImageSrc(secondaryImage)}
            className="object-cover opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105"
          />
        )}

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="inline-flex items-center rounded-full bg-orange-600 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-xs">
              -{discountPct}% OFF
            </span>
          )}
          {product.is_new_arrival && discountPct === 0 && (
            <span className="inline-flex items-center rounded-full bg-neutral-950 px-2.5 py-1 text-[11px] font-semibold text-white">
              New
            </span>
          )}
        </div>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-neutral-950">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-orange-600">
            {product.category?.name || "ShopVanta"}
          </span>
          {product.rating_count > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600">
              <Star className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
              {Number(product.rating_avg).toFixed(1)}
            </span>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="font-display text-base font-bold leading-snug text-neutral-950 hover:text-orange-600 transition-colors line-clamp-2"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-neutral-500 line-clamp-2">
          {product.short_description}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-extrabold text-neutral-950">
                {formatPrice(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <span className="text-xs text-neutral-400 line-through">
                  {formatPrice(product.regular_price)}
                </span>
              )}
            </div>
            {product.stock_quantity > 0 && product.stock_quantity <= 8 && (
              <p className="text-[11px] font-medium text-orange-600">
                Only {product.stock_quantity} left
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={outOfStock}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-neutral-950 px-3.5 text-xs font-semibold text-white hover:bg-orange-600 disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </article>
  );
}
