"use client";

import dynamic from "next/dynamic";
import { useCart } from "@/context/CartContext";

const CartDrawer = dynamic(
  () => import("./CartDrawer").then((mod) => mod.CartDrawer),
  { ssr: false }
);

/**
 * Defers downloading and mounting CartDrawer JS until the shopper opens the drawer.
 */
export function LazyCartDrawer() {
  const { isDrawerOpen } = useCart();

  if (!isDrawerOpen) {
    return null;
  }

  return <CartDrawer />;
}
