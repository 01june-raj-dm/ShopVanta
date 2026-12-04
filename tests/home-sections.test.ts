import { describe, expect, it } from "vitest";
import { selectHomepageSections } from "@/lib/home-sections";
import { FALLBACK_PRODUCTS } from "@/lib/seed-fallback";

describe("Homepage product section deduplication", () => {
  it("never repeats the same product across homepage showcase sections", () => {
    const sections = selectHomepageSections(FALLBACK_PRODUCTS, 4);

    const renderedProducts = [
      ...sections.featuredProducts,
      ...sections.trendingProducts,
      ...sections.specialOffers,
      ...sections.bestSellers,
      ...sections.newArrivals,
    ];

    const ids = renderedProducts.map((p) => p.id);
    const uniqueIds = new Set(ids);

    expect(ids.length).toBe(uniqueIds.size);
    expect(sections.featuredProducts.length).toBe(4);
    expect(sections.trendingProducts.length).toBe(4);
    expect(sections.specialOffers.length).toBe(4);
    expect(sections.newArrivals.length).toBe(4);
  });
});
