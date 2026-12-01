import crypto from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { calculateCartTotals, getEffectivePrice, roundCurrency } from "@/lib/pricing";
import type { Product } from "@/types/database";

export interface ValidatedLineItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SV-${datePart}-${randPart}`;
}

export async function resolveAuthenticatedCustomerId(): Promise<string | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function prepareValidatedOrder(
  requestedItems: Array<{ productId: string; quantity: number }>
) {
  if (!isSupabaseConfigured() || !isSupabaseAdminConfigured()) {
    throw new Error(
      "DATABASE_NOT_CONFIGURED: Supabase PostgreSQL and SUPABASE_SERVICE_ROLE_KEY must be configured in .env.local to place live orders."
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    throw new Error("DATABASE_NOT_CONFIGURED");
  }

  const productIds = Array.from(new Set(requestedItems.map((i) => i.productId)));
  const { data: productRows, error } = await admin
    .from("products")
    .select("*")
    .in("id", productIds)
    .eq("is_active", true);

  if (error) {
    throw new Error(`Failed to load products for checkout: ${error.message}`);
  }

  const productMap = new Map(
    (productRows ?? []).map((p) => [String(p.id), p as Product])
  );

  const lineItems: ValidatedLineItem[] = [];
  for (const reqItem of requestedItems) {
    const product = productMap.get(reqItem.productId);
    if (!product) {
      throw new Error("One or more items in your cart are no longer available.");
    }
    if (product.stock_quantity < reqItem.quantity) {
      throw new Error(
        `Insufficient stock for "${product.name}". Available: ${product.stock_quantity}.`
      );
    }
    const unitPrice = getEffectivePrice(
      Number(product.regular_price),
      product.discount_price !== null ? Number(product.discount_price) : null
    );
    lineItems.push({
      product,
      quantity: reqItem.quantity,
      unitPrice,
      lineTotal: roundCurrency(unitPrice * reqItem.quantity),
    });
  }

  const totals = calculateCartTotals(
    lineItems.map((li) => ({
      regularPrice: Number(li.product.regular_price),
      discountPrice:
        li.product.discount_price !== null
          ? Number(li.product.discount_price)
          : null,
      quantity: li.quantity,
    }))
  );

  return { admin, lineItems, totals };
}

export async function decrementOrderStock(
  lineItems: Array<{ productId: string; quantity: number }>
) {
  const admin = createAdminSupabaseClient();
  if (!admin) return;

  for (const item of lineItems) {
    const { data, error } = await admin.rpc("decrement_product_stock", {
      p_product_id: item.productId,
      p_qty: item.quantity,
    });
    if (error || data === false) {
      throw new Error(
        `Unable to reserve stock for product ${item.productId}. Please retry checkout.`
      );
    }
  }
}
