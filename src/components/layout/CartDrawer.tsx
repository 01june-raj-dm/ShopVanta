"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import {
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  getEffectivePrice,
} from "@/lib/pricing";

export function CartDrawer() {
  const {
    items,
    totals,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div
        className="fixed inset-0"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-orange-600" />
            <h2 className="font-display text-lg font-bold text-neutral-950">
              Your Cart ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="border-b border-neutral-100 bg-orange-50/70 px-6 py-2.5 text-xs text-neutral-700">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 shrink-0 text-orange-600" />
            {totals.freeShippingRemaining === 0 && items.length > 0 ? (
              <span className="font-medium text-neutral-900">
                You unlocked <strong className="text-orange-600">FREE Express Shipping!</strong>
              </span>
            ) : (
              <span>
                Add{" "}
                <strong className="text-orange-600">
                  {formatPrice(
                    items.length > 0
                      ? totals.freeShippingRemaining
                      : FREE_SHIPPING_THRESHOLD
                  )}
                </strong>{" "}
                more for FREE shipping.
              </span>
            )}
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
                <ShoppingBag className="h-8 w-8 text-neutral-400" />
              </div>
              <p className="font-display text-base font-semibold text-neutral-900">
                Your shopping bag is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-neutral-500">
                Discover curated fashion, electronics, home essentials, and more.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center rounded-full bg-neutral-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 transition-colors"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {items.map((item) => {
                const effectivePrice = getEffectivePrice(
                  item.regularPrice,
                  item.discountPrice
                );
                return (
                  <li key={item.productId} className="flex gap-4 py-4">
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={closeDrawer}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
                    >
                      <Image
                        src={item.image || "/images/og-default.jpg"}
                        alt={item.name}
                        fill
                        sizes="80px"
                        unoptimized={!isOptimizableImageSrc(item.image || "/images/og-default.jpg")}
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-semibold text-neutral-900 hover:text-orange-600 line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="text-neutral-400 hover:text-red-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50">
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
                          <span className="min-w-7 text-center text-xs font-semibold text-neutral-900">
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

                        <div className="text-right">
                          <p className="text-sm font-bold text-neutral-950">
                            {formatPrice(effectivePrice * item.quantity)}
                          </p>
                          {item.discountPrice !== null &&
                            item.discountPrice < item.regularPrice && (
                              <p className="text-[11px] text-neutral-400 line-through">
                                {formatPrice(item.regularPrice * item.quantity)}
                              </p>
                            )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Summary & Actions */}
        {items.length > 0 && (
          <div className="border-t border-neutral-200 bg-neutral-50 p-6 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              {totals.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Product Discount</span>
                  <span>-{formatPrice(totals.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span>
                  {totals.shippingCost === 0 ? (
                    <span className="font-semibold text-emerald-700">FREE</span>
                  ) : (
                    formatPrice(totals.shippingCost)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-2.5 text-base font-bold text-neutral-950">
                <span>Total</span>
                <span>{formatPrice(totals.totalAmount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="flex items-center justify-center rounded-full border border-neutral-300 bg-white py-2.5 text-sm font-semibold text-neutral-900 hover:border-neutral-950 transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="flex items-center justify-center rounded-full bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
