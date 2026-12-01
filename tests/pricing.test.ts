import { describe, expect, it } from "vitest";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  calculateCartTotals,
  formatPrice,
  getDiscountPercentage,
  getEffectivePrice,
} from "@/lib/pricing";

describe("ShopVanta Pricing & Cart Calculations", () => {
  it("computes effective price and discount percentage accurately", () => {
    expect(getEffectivePrice(3999, 2999)).toBe(2999);
    expect(getEffectivePrice(3999, null)).toBe(3999);
    expect(getDiscountPercentage(4000, 3000)).toBe(25);
    expect(getDiscountPercentage(2000, 2000)).toBe(0);
    expect(getDiscountPercentage(2000, null)).toBe(0);
  });

  it("charges standard shipping below FREE_SHIPPING_THRESHOLD", () => {
    const totals = calculateCartTotals([
      { regularPrice: 1000, discountPrice: 899, quantity: 1 },
    ]);

    expect(totals.itemCount).toBe(1);
    expect(totals.subtotal).toBe(1000);
    expect(totals.discountTotal).toBe(101);
    expect(totals.discountedSubtotal).toBe(899);
    expect(totals.shippingCost).toBe(STANDARD_SHIPPING_FEE);
    expect(totals.totalAmount).toBe(899 + STANDARD_SHIPPING_FEE);
    expect(totals.freeShippingRemaining).toBe(FREE_SHIPPING_THRESHOLD - 899);
  });

  it("unlocks FREE shipping at or above FREE_SHIPPING_THRESHOLD", () => {
    const totals = calculateCartTotals([
      { regularPrice: 1499, discountPrice: 1099, quantity: 1 },
      { regularPrice: 3999, discountPrice: 2999, quantity: 2 },
    ]);

    expect(totals.itemCount).toBe(3);
    expect(totals.subtotal).toBe(9497);
    expect(totals.discountedSubtotal).toBe(7097);
    expect(totals.discountTotal).toBe(2400);
    expect(totals.shippingCost).toBe(0);
    expect(totals.totalAmount).toBe(7097);
    expect(totals.freeShippingRemaining).toBe(0);
  });

  it("returns zero totals for empty cart", () => {
    const totals = calculateCartTotals([]);
    expect(totals.itemCount).toBe(0);
    expect(totals.shippingCost).toBe(0);
    expect(totals.totalAmount).toBe(0);
  });

  it("formats INR prices cleanly", () => {
    expect(formatPrice(2999)).toContain("2,999");
  });
});
