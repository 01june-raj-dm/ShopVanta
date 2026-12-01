"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Edit, Plus, Search, Star, Trash2 } from "lucide-react";
import { formatPrice, getEffectivePrice } from "@/lib/pricing";
import type { Category, Product } from "@/types/database";

export function AdminProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter && p.category_id !== categoryFilter) return false;
      if (featuredOnly && !p.is_featured) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !(p.sku?.toLowerCase().includes(q) ?? false)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, query, categoryFilter, featuredOnly]);

  async function toggleFeatured(product: Product) {
    const next = !product.is_featured;
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_featured: next }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_featured: next } : p))
      );
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Catalog Management
          </span>
          <h1 className="font-display text-2xl font-extrabold text-neutral-950">
            Products ({products.length})
          </h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or SKU..."
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-sm focus:border-orange-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(e) => setFeaturedOnly(e.target.checked)}
            className="h-4 w-4 accent-orange-600"
          />
          Featured Only
        </label>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-500 uppercase">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((prod) => (
                <tr key={prod.id} className="hover:bg-neutral-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.images[0] || "/images/og-default.jpg"}
                        alt={prod.name}
                        className="h-10 w-10 rounded-lg border border-neutral-200 object-cover bg-neutral-50"
                      />
                      <div>
                        <p className="font-bold text-neutral-950">{prod.name}</p>
                        <p className="font-mono text-[11px] text-neutral-400">
                          {prod.sku || prod.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {prod.category?.name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-neutral-950">
                      {formatPrice(
                        getEffectivePrice(prod.regular_price, prod.discount_price)
                      )}
                    </span>
                    {prod.discount_price !== null &&
                      prod.discount_price < prod.regular_price && (
                        <span className="ml-1.5 text-neutral-400 line-through">
                          {formatPrice(prod.regular_price)}
                        </span>
                      )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        prod.stock_quantity === 0
                          ? "bg-red-100 text-red-700"
                          : prod.stock_quantity <= 10
                            ? "bg-orange-100 text-orange-700"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {prod.stock_quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(prod)}
                      aria-label={`Toggle featured for ${prod.name}`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          prod.is_featured
                            ? "fill-orange-500 text-orange-500"
                            : "text-neutral-300"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/products/${prod.id}/edit`}
                        className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:border-neutral-950"
                        aria-label={`Edit ${prod.name}`}
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod)}
                        aria-label={`Delete ${prod.name}`}
                        className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-neutral-500">
                    No products matched your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
