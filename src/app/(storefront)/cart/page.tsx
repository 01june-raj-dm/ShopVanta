"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import {
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  getEffectivePrice,
} from "@/lib/pricing";

export default function CartPage() {
  const { items, totals, hydrated, updateQuantity, removeItem, clearCart } =
    useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-neutral-200 pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Shopping Bag
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-neutral-950">
            Your Cart ({hydrated ? totals.itemCount : 0} items)
          </h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-neutral-500 hover:text-red-600 cursor-pointer"
          >
            Clear Cart
          </button>
        )}
      </div>

      {!hydrated ? (
        <div className="py-16 text-center text-sm text-neutral-500">
          Loading your shopping cart...
        </div>
      ) : items.length === 0 ? (
        <div className="my-12 rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-xs">
            <ShoppingBag className="h-8 w-8 text-orange-600" />
          </div>
          <h2 className="font-display text-xl font-bold text-neutral-950">
            Your ShopVanta cart is currently empty
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Explore our multi-category catalog and add items you love.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-neutral-950 px-7 text-sm font-bold text-white hover:bg-orange-600 transition-colors"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Items Column */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const effectivePrice = getEffectivePrice(
                item.regularPrice,
                item.discountPrice
              );
              return (
                <div
                  key={item.productId}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
                  >
                    <Image
                      src={item.image || "/images/og-default.jpg"}
                      alt={item.name}
                      fill
                      sizes="96px"
                      unoptimized={!isOptimizableImageSrc(item.image || "/images/og-default.jpg")}
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    {item.categoryName && (
                      <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                        {item.categoryName}
                      </p>
                    )}
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-display text-base font-bold text-neutral-950 hover:text-orange-600"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-1 flex items-baseline gap-2 text-sm">
                      <span className="font-bold text-neutral-900">
                        {formatPrice(effectivePrice)}
                      </span>
                      {item.discountPrice !== null &&
                        item.discountPrice < item.regularPrice && (
                          <span className="text-xs text-neutral-400 line-through">
                            {formatPrice(item.regularPrice)}
                          </span>
                        )}
                    </div>
                  </div>

                  <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-5">
                    <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-1.5 py-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="p-1.5 text-neutral-700 hover:text-orange-600 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-bold text-neutral-950">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stockQuantity}
                        aria-label="Increase quantity"
                        className="p-1.5 text-neutral-700 hover:text-orange-600 disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[90px]">
                      <p className="font-display text-base font-extrabold text-neutral-950">
                        {formatPrice(effectivePrice * item.quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-neutral-200 bg-neutral-50 p-6 space-y-5">
              <h2 className="font-display text-xl font-extrabold text-neutral-950">
                Order Summary
              </h2>

              <div className="flex items-center gap-2 rounded-xl bg-orange-50 border border-orange-200/70 p-3 text-xs text-neutral-800">
                <Truck className="h-4 w-4 shrink-0 text-orange-600" />
                {totals.freeShippingRemaining === 0 ? (
                  <span>
                    Qualified for <strong className="text-orange-600">FREE Express Shipping</strong>!
                  </span>
                ) : (
                  <span>
                    Add{" "}
                    <strong className="text-orange-600">
                      {formatPrice(totals.freeShippingRemaining)}
                    </strong>{" "}
                    more for free shipping (orders ≥ {formatPrice(FREE_SHIPPING_THRESHOLD)}).
                  </span>
                )}
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal ({totals.itemCount} items)</span>
                  <span>{formatPrice(totals.subtotal)}</span>
                </div>
                {totals.discountTotal > 0 && (
                  <div className="flex justify-between font-medium text-emerald-700">
                    <span>Product Discounts</span>
                    <span>-{formatPrice(totals.discountTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping Charges</span>
                  <span>
                    {totals.shippingCost === 0 ? (
                      <span className="font-bold text-emerald-700">FREE</span>
                    ) : (
                      formatPrice(totals.shippingCost)
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-neutral-200 pt-3 text-lg font-extrabold text-neutral-950">
                  <span>Final Total</span>
                  <span>{formatPrice(totals.totalAmount)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-600 text-sm font-bold text-white shadow-md hover:bg-orange-700 transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="flex items-center justify-center gap-2 text-xs text-neutral-500">
                <ShieldCheck className="h-4 w-4 text-orange-600" />
                <span>Razorpay &amp; Cash on Delivery supported</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
