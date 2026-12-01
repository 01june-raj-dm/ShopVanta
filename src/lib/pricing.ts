import type { CartTotals } from "@/types/database";

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 99;

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getEffectivePrice(
  regularPrice: number,
  discountPrice: number | null | undefined
): number {
  if (
    discountPrice !== null &&
    discountPrice !== undefined &&
    discountPrice >= 0 &&
    discountPrice < regularPrice
  ) {
    return roundCurrency(discountPrice);
  }
  return roundCurrency(regularPrice);
}

export function getDiscountPercentage(
  regularPrice: number,
  discountPrice: number | null | undefined
): number {
  if (
    discountPrice === null ||
    discountPrice === undefined ||
    regularPrice <= 0 ||
    discountPrice >= regularPrice
  ) {
    return 0;
  }
  return Math.round(((regularPrice - discountPrice) / regularPrice) * 100);
}

export function formatPrice(amount: number): string {
  const rounded = roundCurrency(amount);
  const hasFraction = Math.abs(rounded % 1) > 0.001;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(rounded);
}

export function calculateCartTotals(
  items: Array<{
    regularPrice: number;
    discountPrice: number | null;
    quantity: number;
  }>
): CartTotals {
  let itemCount = 0;
  let subtotal = 0;
  let discountedSubtotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (qty === 0) continue;

    const regular = roundCurrency(Math.max(0, item.regularPrice));
    const effective = getEffectivePrice(regular, item.discountPrice);

    itemCount += qty;
    subtotal = roundCurrency(subtotal + regular * qty);
    discountedSubtotal = roundCurrency(discountedSubtotal + effective * qty);
  }

  const discountTotal = roundCurrency(Math.max(0, subtotal - discountedSubtotal));
  const shippingCost =
    discountedSubtotal <= 0
      ? 0
      : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
  const totalAmount = roundCurrency(discountedSubtotal + shippingCost);
  const freeShippingRemaining =
    discountedSubtotal <= 0
      ? FREE_SHIPPING_THRESHOLD
      : Math.max(0, roundCurrency(FREE_SHIPPING_THRESHOLD - discountedSubtotal));

  return {
    itemCount,
    subtotal,
    discountTotal,
    discountedSubtotal,
    shippingCost,
    totalAmount,
    freeShippingRemaining,
  };
}
