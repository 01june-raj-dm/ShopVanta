import type { Product } from "@/types/database";

/**
 * Picks up to `limit` unseen products from `pool` while updating `usedIds` so no
 * product card is repeated across multiple showcase sections on the homepage.
 */
export function pickDistinctProducts(
  pool: Product[],
  usedIds: Set<string>,
  limit: number
): Product[] {
  const selected: Product[] = [];
  for (const product of pool) {
    if (selected.length >= limit) break;
    if (usedIds.has(product.id)) continue;
    usedIds.add(product.id);
    selected.push(product);
  }
  return selected;
}

export interface HomepageSections {
  featuredProducts: Product[];
  trendingProducts: Product[];
  specialOffers: Product[];
  bestSellers: Product[];
  newArrivals: Product[];
}

/**
 * Allocates distinct 4-card homepage showcase rows so high-priority product
 * names and descriptions never repeat multiple times on the landing page.
 */
export function selectHomepageSections(
  allProducts: Product[],
  cardsPerSection = 4
): HomepageSections {
  const usedIds = new Set<string>();

  const featuredProducts = pickDistinctProducts(
    allProducts.filter((p) => p.is_featured),
    usedIds,
    cardsPerSection
  );

  const trendingProducts = pickDistinctProducts(
    allProducts.filter((p) => p.is_trending),
    usedIds,
    cardsPerSection
  );

  const discountedPool = allProducts
    .filter((p) => p.discount_price !== null && p.discount_price < p.regular_price)
    .sort((a, b) => {
      const pctA = (a.regular_price - (a.discount_price ?? a.regular_price)) / a.regular_price;
      const pctB = (b.regular_price - (b.discount_price ?? b.regular_price)) / b.regular_price;
      return pctB - pctA;
    });

  const specialOffers = pickDistinctProducts(discountedPool, usedIds, cardsPerSection);

  const remainingBestSellers = allProducts.filter(
    (p) => p.is_bestseller && !usedIds.has(p.id)
  );
  const remainingNewArrivals = allProducts.filter(
    (p) => p.is_new_arrival && !usedIds.has(p.id)
  );

  // Only split into two separate rows when enough distinct products exist for both full rows.
  if (
    remainingBestSellers.length >= cardsPerSection &&
    remainingNewArrivals.length >= cardsPerSection
  ) {
    const bestSellers = pickDistinctProducts(remainingBestSellers, usedIds, cardsPerSection);
    const newArrivals = pickDistinctProducts(remainingNewArrivals, usedIds, cardsPerSection);
    return { featuredProducts, trendingProducts, specialOffers, bestSellers, newArrivals };
  }

  const newArrivals = pickDistinctProducts(
    [...remainingNewArrivals, ...remainingBestSellers, ...allProducts],
    usedIds,
    cardsPerSection
  );

  return {
    featuredProducts,
    trendingProducts,
    specialOffers,
    bestSellers: [],
    newArrivals,
  };
}
