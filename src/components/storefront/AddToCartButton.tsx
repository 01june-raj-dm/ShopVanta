"use client";

import React from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface AddToCartButtonProps {
  productId: string;
  slug: string;
  name: string;
  image: string;
  categoryName?: string;
  regularPrice: number;
  discountPrice: number | null;
  stockQuantity: number;
}

export function AddToCartButton({
  productId,
  slug,
  name,
  image,
  categoryName,
  regularPrice,
  discountPrice,
  stockQuantity,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const outOfStock = stockQuantity <= 0;

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem({
      productId,
      slug,
      name,
      image,
      categoryName,
      regularPrice,
      discountPrice,
      stockQuantity,
    });
  }

  return (
    <button
      type="button"
      onClick={handleQuickAdd}
      disabled={outOfStock}
      aria-label={`Add ${name} to cart`}
      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-neutral-950 px-3.5 text-xs font-semibold text-white hover:bg-orange-600 disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors cursor-pointer"
    >
      <ShoppingBag className="h-3.5 w-3.5" />
      <span>Add</span>
    </button>
  );
}
