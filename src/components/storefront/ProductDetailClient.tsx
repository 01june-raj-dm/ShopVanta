"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import {
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  WHATSAPP_NUMBER_DISPLAY,
  WhatsAppIcon,
  buildWhatsAppUrl,
} from "@/components/brand/SocialIcons";
import { ShareButtons } from "@/components/storefront/ShareButtons";
import { trackViewItem } from "@/lib/analytics";
import {
  formatPrice,
  getDiscountPercentage,
  getEffectivePrice,
} from "@/lib/pricing";
import type { Product, ProductReview } from "@/types/database";

interface ProductDetailClientProps {
  product: Product;
  initialReviews: ProductReview[];
  customerName?: string | null;
}

export function ProductDetailClient({
  product,
  initialReviews,
  customerName = null,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const images =
    product.images.length > 0 ? product.images : ["/images/og-default.jpg"];
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [authorName, setAuthorName] = useState(customerName || "");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [reviewStatus, setReviewStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [reviewMsg, setReviewMsg] = useState("");

  const effectivePrice = getEffectivePrice(
    product.regular_price,
    product.discount_price
  );
  const discountPct = getDiscountPercentage(
    product.regular_price,
    product.discount_price
  );
  const inStock = product.stock_quantity > 0;

  useEffect(() => {
    trackViewItem({
      id: product.id,
      name: product.name,
      category: product.category?.name,
      price: effectivePrice,
    });
  }, [product.id, product.name, product.category?.name, effectivePrice]);

  useEffect(() => {
    if (customerName || typeof document === "undefined") return;
    if (!document.cookie.includes("sb-")) return;

    let cancelled = false;
    import("@/lib/supabase/client")
      .then(async ({ createBrowserSupabaseClient }) => {
        const supabase = createBrowserSupabaseClient();
        if (!supabase || cancelled) return;
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || cancelled) return;

        const { data: profile } = await supabase
          .from("customers")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle();

        if (!cancelled && profile?.full_name) {
          setAuthorName((prev) => prev || profile.full_name);
        }
      })
      .catch(() => {
        // Ignore transient profile prefill error
      });

    return () => {
      cancelled = true;
    };
  }, [customerName]);

  function handleAddToCart() {
    if (!inStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: images[0],
        categoryName: product.category?.name,
        regularPrice: product.regular_price,
        discountPrice: product.discount_price,
        stockQuantity: product.stock_quantity,
      },
      quantity,
      { openDrawer: true }
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  function handleBuyNow() {
    if (!inStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: images[0],
        categoryName: product.category?.name,
        regularPrice: product.regular_price,
        discountPrice: product.discount_price,
        stockQuantity: product.stock_quantity,
      },
      quantity,
      { openDrawer: false }
    );
    router.push("/checkout");
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setReviewStatus("submitting");
    setReviewMsg("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName,
          rating,
          title,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewStatus("error");
        setReviewMsg(data.error || "Unable to submit review.");
        return;
      }

      if (data.review) {
        setReviews((prev) => [data.review as ProductReview, ...prev]);
      }
      setTitle("");
      setComment("");
      setReviewStatus("success");
      setReviewMsg("Thank you! Your review has been published.");
    } catch {
      setReviewStatus("error");
      setReviewMsg("Network error submitting review.");
    }
  }

  return (
    <div className="space-y-16">
      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-50">
            <Image
              src={images[selectedImage] || images[0]}
              alt={`${product.name} image ${selectedImage + 1}`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
              fetchPriority="high"
              unoptimized={!isOptimizableImageSrc(images[selectedImage] || images[0])}
              className="object-cover"
            />
            {discountPct > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm">
                Save {discountPct}%
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-neutral-50 transition-all cursor-pointer ${
                    selectedImage === idx
                      ? "border-orange-600 ring-2 ring-orange-500/20"
                      : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    sizes="120px"
                    unoptimized={!isOptimizableImageSrc(img)}
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Actions */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wider">
            <span className="rounded-full bg-orange-50 px-3 py-1 text-orange-600">
              {product.category?.name || "ShopVanta"}
            </span>
            {product.sku && (
              <span className="font-mono text-neutral-400">SKU: {product.sku}</span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
            {product.name}
          </h1>

          {/* Ratings */}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= Math.round(product.rating_avg || 5)
                      ? "fill-orange-500 text-orange-500"
                      : "text-neutral-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-neutral-600">
              {product.rating_count > 0
                ? `${Number(product.rating_avg).toFixed(1)} (${product.rating_count} reviews)`
                : "New Arrival"}
            </span>
          </div>

          {/* Price Block */}
          <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-neutral-200 py-5">
            <span className="font-display text-3xl font-extrabold text-neutral-950">
              {formatPrice(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <>
                <span className="text-lg text-neutral-400 line-through">
                  {formatPrice(product.regular_price)}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  You save {formatPrice(product.regular_price - effectivePrice)}
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="mt-5 text-base leading-relaxed text-neutral-600">
            {product.description}
          </p>

          {/* Stock Indicator */}
          <div className="mt-6 flex items-center gap-2 text-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                inStock ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
            {inStock ? (
              <span className="font-semibold text-neutral-900">
                In Stock{" "}
                <span className="font-normal text-neutral-500">
                  ({product.stock_quantity} units ready to ship)
                </span>
              </span>
            ) : (
              <span className="font-semibold text-red-600">
                Currently Out of Stock
              </span>
            )}
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex h-12 items-center rounded-full border border-neutral-300 bg-white px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!inStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center text-sm font-bold text-neutral-950">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(Math.max(1, product.stock_quantity), q + 1)
                    )
                  }
                  disabled={!inStock || quantity >= product.stock_quantity}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 min-w-[180px] h-12 inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-bold text-white hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4 text-orange-400" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="flex-1 min-w-[160px] h-12 inline-flex items-center justify-center gap-2 rounded-full bg-orange-600 px-6 text-sm font-bold text-white hover:bg-orange-700 disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>
            </div>

            <a
              href={buildWhatsAppUrl(
                `Hi ShopVanta, I'm interested in "${product.name}" (${formatPrice(effectivePrice)}, Qty: ${quantity}). Please share order/delivery details.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/70 px-6 text-xs font-bold text-emerald-800 hover:border-[#25D366] hover:bg-[#25D366] hover:text-white transition-colors"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              Ask or Order on WhatsApp ({WHATSAPP_NUMBER_DISPLAY})
            </a>
          </div>

          {/* Shipping & Warranty Guarantees */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-xs text-neutral-700">
            <div className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-orange-600 mt-0.5" />
              <div>
                <p className="font-bold text-neutral-950">Fast Dispatch</p>
                <p>Free express delivery on orders above ₹999</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-orange-600 mt-0.5" />
              <div>
                <p className="font-bold text-neutral-950">Verified Quality</p>
                <p>Razorpay encrypted checkout &amp; 14-day returns</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <ShareButtons
              title={product.name}
              urlPath={`/product/${product.slug}`}
            />
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="border-t border-neutral-200 pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-2xl font-extrabold text-neutral-950">
              Customer Reviews
            </h2>
            <p className="text-sm text-neutral-600">
              Verified feedback from ShopVanta shoppers. Have you purchased this item? Share your thoughts below.
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 space-y-4"
            >
              <h3 className="font-display text-base font-bold text-neutral-950">
                Write a Review
              </h3>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`Rate ${value} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          value <= rating
                            ? "fill-orange-500 text-orange-500"
                            : "text-neutral-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summarize your experience"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Review
                </label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share build quality, sizing, or performance notes..."
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={reviewStatus === "submitting"}
                className="w-full rounded-full bg-neutral-950 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {reviewStatus === "submitting" ? "Submitting..." : "Submit Review"}
              </button>

              {reviewMsg && (
                <p
                  className={`text-xs font-medium ${
                    reviewStatus === "success"
                      ? "text-emerald-700"
                      : "text-orange-600"
                  }`}
                >
                  {reviewMsg}
                </p>
              )}
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
                No reviews yet for this item. Be the first to review!
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-orange-500 text-orange-500"
                                : "text-neutral-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-display text-sm font-bold text-neutral-950">
                        {rev.title}
                      </span>
                    </div>
                    {rev.is_verified_purchase && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Verified Buyer
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    {rev.comment}
                  </p>
                  <p className="text-xs text-neutral-400">
                    By <strong className="text-neutral-700">{rev.author_name}</strong> ·{" "}
                    {new Date(rev.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
