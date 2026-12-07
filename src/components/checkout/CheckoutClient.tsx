"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import {
  AlertCircle,
  Banknote,
  CreditCard,
  Lock,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, getEffectivePrice } from "@/lib/pricing";
import {
  trackBeginCheckout,
  trackPurchase,
} from "@/components/analytics/GoogleIntegrations";
import type { CustomerProfile } from "@/types/database";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: Record<string, unknown>) => void) => void;
    };
  }
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutClient({
  profile,
  razorpayReady,
}: {
  profile: CustomerProfile | null;
  razorpayReady: boolean;
}) {
  const router = useRouter();
  const { items, totals, hydrated, clearCart } = useCart();

  const [customerName, setCustomerName] = useState(profile?.full_name || "");
  const [email, setEmail] = useState(profile?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [shippingAddress, setShippingAddress] = useState(profile?.address || "");
  const [city, setCity] = useState(profile?.city || "");
  const [state, setState] = useState(profile?.state || "");
  const [pinCode, setPinCode] = useState(profile?.pin_code || "");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    razorpayReady ? "razorpay" : "cod"
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
    trackBeginCheckout({
      value: totals.totalAmount,
      items: items.map((item) => ({
        id: item.productId,
        name: item.name,
        category: item.categoryName,
        price: getEffectivePrice(item.regularPrice, item.discountPrice),
        quantity: item.quantity,
      })),
    });
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!hydrated) {
    return (
      <div className="py-20 text-center text-sm text-neutral-500">
        Preparing secure checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl my-12 rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center">
        <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-orange-600" />
        <h2 className="font-display text-2xl font-extrabold text-neutral-950">
          No items to checkout
        </h2>
        <p className="mt-2 text-sm text-neutral-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-neutral-950 px-7 text-sm font-bold text-white hover:bg-orange-600 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);

    const payload = {
      customerName,
      email,
      phone,
      shippingAddress,
      city,
      state,
      pinCode,
      notes,
      paymentMethod,
      items: items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
    };

    try {
      if (paymentMethod === "cod") {
        const res = await fetch("/api/checkout/cod", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMessage(data.error || "Unable to place Cash on Delivery order.");
          setSubmitting(false);
          return;
        }

        trackPurchase({
          transactionId: data.orderNumber,
          value: data.totalAmount,
          shipping: data.shippingCost,
          items: items.map((item) => ({
            id: item.productId,
            name: item.name,
            price: getEffectivePrice(item.regularPrice, item.discountPrice),
            quantity: item.quantity,
          })),
        });

        clearCart();
        router.push(
          `/checkout/success?orderId=${encodeURIComponent(data.orderId)}&orderNumber=${encodeURIComponent(data.orderNumber)}&method=cod`
        );
        return;
      }

      // Razorpay Flow — creates a real server-side Razorpay order and opens official Checkout modal
      const createRes = await fetch("/api/checkout/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const createData = await createRes.json();

      if (!createRes.ok) {
        setErrorMessage(
          createData.error ||
            "Razorpay checkout could not be initialized. Check your gateway keys."
        );
        setSubmitting(false);
        return;
      }

      const sdkLoaded = await loadRazorpayCheckoutScript();
      if (!sdkLoaded || !window.Razorpay) {
        setErrorMessage(
          "Failed to load Razorpay Checkout SDK. Please check your internet connection."
        );
        setSubmitting(false);
        return;
      }

      const razorpayInstance = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency,
        name: "ShopVanta",
        description: `Order ${createData.orderNumber}`,
        order_id: createData.razorpayOrderId,
        prefill: {
          name: customerName,
          email,
          contact: phone,
        },
        theme: {
          color: "#F97316",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/checkout/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: createData.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.verified) {
              setErrorMessage(
                verifyData.error ||
                  "Payment verification failed. Your order was not confirmed."
              );
              setSubmitting(false);
              return;
            }

            trackPurchase({
              transactionId: verifyData.orderNumber,
              value: verifyData.totalAmount,
              shipping: verifyData.shippingCost,
              items: items.map((item) => ({
                id: item.productId,
                name: item.name,
                price: getEffectivePrice(item.regularPrice, item.discountPrice),
                quantity: item.quantity,
              })),
            });

            clearCart();
            router.push(
              `/checkout/success?orderId=${encodeURIComponent(verifyData.orderId)}&orderNumber=${encodeURIComponent(verifyData.orderNumber)}&method=razorpay`
            );
          } catch {
            setErrorMessage(
              "Unable to verify payment signature. Contact support with your order reference."
            );
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setErrorMessage(
              "Razorpay checkout was dismissed before payment completion. No charges were confirmed."
            );
            setSubmitting(false);
          },
        },
      });

      razorpayInstance.on("payment.failed", (resp: Record<string, unknown>) => {
        const errObj = resp.error as { description?: string } | undefined;
        setErrorMessage(
          errObj?.description || "Razorpay payment failed. Please retry or use COD."
        );
        setSubmitting(false);
      });

      razorpayInstance.open();
    } catch {
      setErrorMessage("Network error occurred during checkout.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-10 lg:grid-cols-12"
    >
      {/* Left Shipping & Payment Form */}
      <div className="lg:col-span-7 space-y-8">
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl font-extrabold text-neutral-950">
            1. Shipping Information
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Full Shipping Address *
              </label>
              <textarea
                required
                rows={2}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Flat/House No., Street, Landmark"
                className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                State *
              </label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Karnataka"
                className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                PIN Code *
              </label>
              <input
                type="text"
                required
                pattern="\d{6}"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="560038"
                className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Delivery Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Leave with reception"
                className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Payment Method Selection */}
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-extrabold text-neutral-950">
            2. Payment Method
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-all ${
                paymentMethod === "razorpay"
                  ? "border-orange-600 bg-orange-50/50"
                  : "border-neutral-200 hover:border-neutral-300"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="razorpay"
                checked={paymentMethod === "razorpay"}
                onChange={() => setPaymentMethod("razorpay")}
                className="mt-1 accent-orange-600"
              />
              <div>
                <div className="flex items-center gap-2 font-display text-sm font-bold text-neutral-950">
                  <CreditCard className="h-4 w-4 text-orange-600" />
                  Razorpay Online
                </div>
                <p className="mt-1 text-xs text-neutral-600">
                  UPI, Credit/Debit Cards, NetBanking &amp; Wallets with cryptographic verification.
                </p>
                {!razorpayReady && (
                  <p className="mt-1.5 text-[11px] font-semibold text-orange-600">
                    Gateway keys pending in .env (will not simulate payment).
                  </p>
                )}
              </div>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-all ${
                paymentMethod === "cod"
                  ? "border-orange-600 bg-orange-50/50"
                  : "border-neutral-200 hover:border-neutral-300"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                className="mt-1 accent-orange-600"
              />
              <div>
                <div className="flex items-center gap-2 font-display text-sm font-bold text-neutral-950">
                  <Banknote className="h-4 w-4 text-orange-600" />
                  Cash on Delivery (COD)
                </div>
                <p className="mt-1 text-xs text-neutral-600">
                  Pay in cash or UPI upon doorstep delivery.
                </p>
              </div>
            </label>
          </div>
        </section>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Right Order Summary */}
      <aside className="lg:col-span-5">
        <div className="sticky top-24 rounded-3xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl font-extrabold text-neutral-950">
            Order Summary ({totals.itemCount})
          </h2>

          <ul className="divide-y divide-neutral-200 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => {
              const eff = getEffectivePrice(
                item.regularPrice,
                item.discountPrice
              );
              return (
                <li key={item.productId} className="flex items-center gap-3 py-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-white">
                    <Image
                      src={item.image || "/images/og-default.jpg"}
                      alt={item.name}
                      fill
                      sizes="56px"
                      unoptimized={!isOptimizableImageSrc(item.image || "/images/og-default.jpg")}
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-950">
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-neutral-950">
                    {formatPrice(eff * item.quantity)}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="space-y-2 border-t border-neutral-200 pt-4 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>{formatPrice(totals.subtotal)}</span>
            </div>
            {totals.discountTotal > 0 && (
              <div className="flex justify-between font-medium text-emerald-700">
                <span>Discount</span>
                <span>-{formatPrice(totals.discountTotal)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span>
                {totals.shippingCost === 0 ? (
                  <span className="font-bold text-emerald-700">FREE</span>
                ) : (
                  formatPrice(totals.shippingCost)
                )}
              </span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-3 text-lg font-extrabold text-neutral-950">
              <span>Payable Total</span>
              <span>{formatPrice(totals.totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-600 text-sm font-bold text-white shadow-lg shadow-orange-600/20 hover:bg-orange-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            {submitting
              ? "Processing..."
              : paymentMethod === "razorpay"
                ? `Pay ${formatPrice(totals.totalAmount)} with Razorpay`
                : `Confirm COD Order (${formatPrice(totals.totalAmount)})`}
          </button>

          <p className="text-center text-xs text-neutral-500">
            All prices and stock are verified server-side before order confirmation.
          </p>
        </div>
      </aside>
    </form>
  );
}
