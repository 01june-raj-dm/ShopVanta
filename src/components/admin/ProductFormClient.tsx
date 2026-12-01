"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { slugify } from "@/lib/validators";
import type { Category, Product } from "@/types/database";

export function ProductFormClient({
  categories,
  existingProduct,
}: {
  categories: Category[];
  existingProduct?: Product | null;
}) {
  const router = useRouter();
  const isEdit = Boolean(existingProduct);

  const [name, setName] = useState(existingProduct?.name || "");
  const [slug, setSlug] = useState(existingProduct?.slug || "");
  const [sku, setSku] = useState(existingProduct?.sku || "");
  const [categoryId, setCategoryId] = useState(
    existingProduct?.category_id || categories[0]?.id || ""
  );
  const [shortDescription, setShortDescription] = useState(
    existingProduct?.short_description || ""
  );
  const [description, setDescription] = useState(
    existingProduct?.description || ""
  );
  const [regularPrice, setRegularPrice] = useState(
    existingProduct ? String(existingProduct.regular_price) : ""
  );
  const [discountPrice, setDiscountPrice] = useState(
    existingProduct?.discount_price !== null &&
      existingProduct?.discount_price !== undefined
      ? String(existingProduct.discount_price)
      : ""
  );
  const [stockQuantity, setStockQuantity] = useState(
    existingProduct ? String(existingProduct.stock_quantity) : "10"
  );
  const [images, setImages] = useState<string[]>(
    existingProduct?.images ?? []
  );
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(
    existingProduct?.is_featured ?? false
  );
  const [isTrending, setIsTrending] = useState(
    existingProduct?.is_trending ?? false
  );
  const [isBestseller, setIsBestseller] = useState(
    existingProduct?.is_bestseller ?? false
  );
  const [isNewArrival, setIsNewArrival] = useState(
    existingProduct?.is_new_arrival ?? true
  );
  const [isActive, setIsActive] = useState(existingProduct?.is_active ?? true);
  const [metaTitle, setMetaTitle] = useState(existingProduct?.meta_title || "");
  const [metaDescription, setMetaDescription] = useState(
    existingProduct?.meta_description || ""
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  function handleNameChange(val: string) {
    setName(val);
    if (!isEdit) {
      setSlug(slugify(val));
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("bucket", "product-images");
      Array.from(fileList).forEach((f) => formData.append("files", f));

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Image upload failed.");
      } else if (Array.isArray(data.urls)) {
        setImages((prev) => [...prev, ...data.urls]);
      }
    } catch {
      setErrorMsg("Network error uploading images.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function addManualUrl() {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setManualImageUrl("");
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      sku: sku.trim() || null,
      short_description: shortDescription.trim(),
      description: description.trim(),
      regular_price: Number(regularPrice),
      discount_price: discountPrice.trim() ? Number(discountPrice) : null,
      category_id: categoryId,
      images,
      stock_quantity: Number(stockQuantity),
      is_featured: isFeatured,
      is_trending: isTrending,
      is_bestseller: isBestseller,
      is_new_arrival: isNewArrival,
      is_active: isActive,
      meta_title: metaTitle.trim() || null,
      meta_description: metaDescription.trim() || null,
    };

    try {
      const endpoint = isEdit
        ? `/api/admin/products/${existingProduct!.id}`
        : "/api/admin/products";
      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Unable to save product.");
        setSaving(false);
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setErrorMsg("Network error saving product.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-orange-600 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Products
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-neutral-950">
            {isEdit ? `Edit: ${existingProduct!.name}` : "Add New Product"}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-neutral-950">
              Product Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                  SEO Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 font-mono text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                  SKU (Optional)
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SV-001"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 font-mono text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                  Short Description *
                </label>
                <input
                  type="text"
                  required
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                  Full Description *
                </label>
                <textarea
                  required
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Multi-image Upload & Gallery */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-neutral-950">
              Product Images ({images.length})
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition-colors cursor-pointer">
                <Upload className="h-4 w-4" />
                {uploading ? "Uploading..." : "Upload Images to Supabase"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <div className="flex flex-1 min-w-[220px] gap-2">
                <input
                  type="text"
                  value={manualImageUrl}
                  onChange={(e) => setManualImageUrl(e.target.value)}
                  placeholder="Or paste image URL (/images/... or https://...)"
                  className="flex-1 rounded-xl border border-neutral-300 px-3.5 py-2 text-xs focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addManualUrl}
                  className="inline-flex items-center gap-1 rounded-xl border border-neutral-300 px-3 text-xs font-bold text-neutral-800 hover:border-neutral-950 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2">
                {images.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
                  >
                    <img
                      src={img}
                      alt={`Product image ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Remove image"
                      className="absolute right-2 top-2 rounded-full bg-black/75 p-1.5 text-white hover:bg-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    {idx === 0 && (
                      <span className="absolute left-2 bottom-2 rounded-full bg-orange-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SEO Metadata */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-neutral-950">
              SEO Overrides (Optional)
            </h2>
            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Meta Title
              </label>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar: Pricing, Category, Stock, Visibility */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-neutral-950">
              Pricing &amp; Inventory
            </h2>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Category *
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Regular Price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                step="0.01"
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Discount Price (₹)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                required
                min={0}
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-neutral-950">
              Merchandising Flags
            </h2>
            {[
              { label: "Active (Visible in Store)", checked: isActive, set: setIsActive },
              { label: "Featured Product", checked: isFeatured, set: setIsFeatured },
              { label: "Trending Product", checked: isTrending, set: setIsTrending },
              { label: "Best Seller", checked: isBestseller, set: setIsBestseller },
              { label: "New Arrival", checked: isNewArrival, set: setIsNewArrival },
            ].map((flag) => (
              <label
                key={flag.label}
                className="flex items-center justify-between text-sm text-neutral-700 cursor-pointer py-1"
              >
                <span>{flag.label}</span>
                <input
                  type="checkbox"
                  checked={flag.checked}
                  onChange={(e) => flag.set(e.target.checked)}
                  className="h-4 w-4 accent-orange-600"
                />
              </label>
            ))}
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="h-12 w-full rounded-full bg-orange-600 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving
              ? "Saving Product..."
              : isEdit
                ? "Update Product"
                : "Publish Product"}
          </button>
        </div>
      </div>
    </form>
  );
}
