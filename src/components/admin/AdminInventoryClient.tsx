"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import type { Product } from "@/types/database";

export function AdminInventoryClient({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [drafts, setDrafts] = useState<Record<string, string>>(
    Object.fromEntries(initialProducts.map((p) => [p.id, String(p.stock_quantity)]))
  );
  const [savedId, setSavedId] = useState<string | null>(null);

  async function saveStock(productId: string) {
    const qty = Math.max(0, Math.floor(Number(drafts[productId] || 0)));
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock_quantity: qty }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, stock_quantity: qty } : p
        )
      );
      setSavedId(productId);
      setTimeout(() => setSavedId(null), 1500);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          Stock Control
        </span>
        <h1 className="font-display text-2xl font-extrabold text-neutral-950">
          Inventory Management
        </h1>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Units Available</th>
                <th className="px-4 py-3 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-bold text-neutral-950">
                    {p.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-neutral-500">
                    {p.sku || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        p.stock_quantity === 0
                          ? "bg-red-100 text-red-700"
                          : p.stock_quantity <= 10
                            ? "bg-orange-100 text-orange-700"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {p.stock_quantity === 0
                        ? "Out of Stock"
                        : p.stock_quantity <= 10
                          ? "Low Stock"
                          : "Healthy"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      value={drafts[p.id] ?? String(p.stock_quantity)}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [p.id]: e.target.value,
                        }))
                      }
                      className="w-24 rounded-lg border border-neutral-300 px-2.5 py-1.5 text-sm font-semibold"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => saveStock(p.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-4 py-1.5 text-xs font-bold text-white hover:bg-orange-600 transition-colors cursor-pointer"
                    >
                      {savedId === p.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-orange-400" />
                          Saved
                        </>
                      ) : (
                        "Update Stock"
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
