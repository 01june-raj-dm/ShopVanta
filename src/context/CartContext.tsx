"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { calculateCartTotals } from "@/lib/pricing";
import { trackAddToCart } from "@/components/analytics/GoogleIntegrations";
import type { CartItem, CartTotals } from "@/types/database";

const STORAGE_KEY = "shopvanta_cart_v1";

interface CartSnapshot {
  items: CartItem[];
  hydrated: boolean;
}

const SERVER_SNAPSHOT: CartSnapshot = {
  items: [],
  hydrated: false,
};

let storeSnapshot: CartSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.productId === "string" &&
        typeof item.quantity === "number" &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

function persistCart(items: CartItem[]) {
  storeSnapshot = { items, hydrated: true };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }
  emitChange();
}

function subscribeCart(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getClientSnapshot(): CartSnapshot {
  return storeSnapshot;
}

function getServerSnapshot(): CartSnapshot {
  return SERVER_SNAPSHOT;
}

interface CartContextValue {
  items: CartItem[];
  totals: CartTotals;
  isDrawerOpen: boolean;
  hydrated: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    item: Omit<CartItem, "quantity">,
    quantity?: number,
    options?: { openDrawer?: boolean }
  ) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeCart,
    getClientSnapshot,
    getServerSnapshot
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const items = readStoredCart();
    storeSnapshot = { items, hydrated: true };
    emitChange();

    function handleStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) {
        storeSnapshot = { items: readStoredCart(), hydrated: true };
        emitChange();
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback(
    (
      newItem: Omit<CartItem, "quantity">,
      quantity = 1,
      options?: { openDrawer?: boolean }
    ) => {
      if (newItem.stockQuantity <= 0) return;

      const qtyToAdd = Math.max(1, Math.floor(quantity));
      const prev = storeSnapshot.items;
      const existingIndex = prev.findIndex(
        (i) => i.productId === newItem.productId
      );

      let nextItems: CartItem[];
      if (existingIndex === -1) {
        const clamped = Math.min(qtyToAdd, Math.max(1, newItem.stockQuantity));
        nextItems = [...prev, { ...newItem, quantity: clamped }];
      } else {
        nextItems = prev.map((item, idx) => {
          if (idx !== existingIndex) return item;
          const maxStock = Math.max(
            1,
            newItem.stockQuantity || item.stockQuantity
          );
          const nextQty = Math.min(item.quantity + qtyToAdd, maxStock);
          return {
            ...item,
            ...newItem,
            quantity: nextQty,
          };
        });
      }

      persistCart(nextItems);

      const effectivePrice =
        newItem.discountPrice !== null &&
        newItem.discountPrice < newItem.regularPrice
          ? newItem.discountPrice
          : newItem.regularPrice;

      trackAddToCart({
        id: newItem.productId,
        name: newItem.name,
        category: newItem.categoryName,
        price: effectivePrice,
        quantity: qtyToAdd,
      });

      if (options?.openDrawer !== false) {
        setIsDrawerOpen(true);
      }
    },
    []
  );

  const removeItem = useCallback((productId: string) => {
    persistCart(
      storeSnapshot.items.filter((item) => item.productId !== productId)
    );
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      persistCart(
        storeSnapshot.items.filter((item) => item.productId !== productId)
      );
      return;
    }
    persistCart(
      storeSnapshot.items.map((item) => {
        if (item.productId !== productId) return item;
        const maxStock = Math.max(1, item.stockQuantity);
        return {
          ...item,
          quantity: Math.min(Math.floor(quantity), maxStock),
        };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    persistCart([]);
  }, []);

  const totals = useMemo(
    () => calculateCartTotals(snapshot.items),
    [snapshot.items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items: snapshot.items,
      totals,
      isDrawerOpen,
      hydrated: snapshot.hydrated,
      openDrawer,
      closeDrawer,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [
      snapshot.items,
      snapshot.hydrated,
      totals,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
