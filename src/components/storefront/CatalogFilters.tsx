"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import type { Category } from "@/types/database";

interface CatalogFiltersProps {
  categories?: Category[];
  showCategoryFilter?: boolean;
  initialValues: {
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    onSale?: boolean;
    inStock?: boolean;
    sort?: string;
  };
}

export function CatalogFilters({
  categories = [],
  showCategoryFilter = false,
  initialValues,
}: CatalogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [q, setQ] = useState(initialValues.q || "");
  const [category, setCategory] = useState(initialValues.category || "");
  const [minPrice, setMinPrice] = useState(initialValues.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initialValues.maxPrice || "");
  const [onSale, setOnSale] = useState(Boolean(initialValues.onSale));
  const [inStock, setInStock] = useState(Boolean(initialValues.inStock));
  const [sort, setSort] = useState(initialValues.sort || "featured");

  function applyFilters(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (showCategoryFilter && category) params.set("category", category);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (onSale) params.set("onSale", "true");
    if (inStock) params.set("inStock", "true");
    if (sort && sort !== "featured") params.set("sort", sort);

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function resetFilters() {
    setQ("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setOnSale(false);
    setInStock(false);
    setSort("featured");
    router.push(pathname);
  }

  return (
    <form
      onSubmit={applyFilters}
      className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-sm font-bold text-neutral-950">
          <SlidersHorizontal className="h-4 w-4 text-orange-600" />
          Filter &amp; Sort Products
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-orange-600 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          Reset All
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search keyword..."
          aria-label="Filter by keyword"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
        />

        {showCategoryFilter && (
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        )}

        <input
          type="number"
          min={0}
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="Min ₹"
          aria-label="Minimum price"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
        />

        <input
          type="number"
          min={0}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max ₹"
          aria-label="Maximum price"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
        />

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort products"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="newest">Newest Arrivals</option>
          <option value="rating">Top Rated</option>
        </select>

        <button
          type="submit"
          className="rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors cursor-pointer"
        >
          Apply Filters
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium text-neutral-700">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={onSale}
            onChange={(e) => setOnSale(e.target.checked)}
            className="h-4 w-4 accent-orange-600 rounded"
          />
          Special Offers Only
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="h-4 w-4 accent-orange-600 rounded"
          />
          In Stock Only
        </label>
      </div>
    </form>
  );
}
