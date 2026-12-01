import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validators";
import {
  decrementOrderStock,
  generateOrderNumber,
  prepareValidatedOrder,
  resolveAuthenticatedCustomerId,
} from "@/lib/checkout-server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    if (parsed.data.paymentMethod !== "cod") {
      return NextResponse.json(
        { error: "Invalid payment method for COD endpoint." },
        { status: 400 }
      );
    }

    const { admin, lineItems, totals } = await prepareValidatedOrder(
      parsed.data.items
    );
    const customerId = await resolveAuthenticatedCustomerId();
    const orderNumber = generateOrderNumber();

    // Reserve stock atomically first
    await decrementOrderStock(
      lineItems.map((li) => ({
        productId: li.product.id,
        quantity: li.quantity,
      }))
    );

    const { data: order, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_id: customerId,
        customer_name: parsed.data.customerName,
        customer_email: parsed.data.email,
        customer_phone: parsed.data.phone,
        shipping_address: parsed.data.shippingAddress,
        city: parsed.data.city,
        state: parsed.data.state,
        pin_code: parsed.data.pinCode,
        subtotal: totals.subtotal,
        discount_total: totals.discountTotal,
        shipping_cost: totals.shippingCost,
        total_amount: totals.totalAmount,
        payment_method: "cod",
        payment_status: "pending",
        order_status: "confirmed",
        notes: parsed.data.notes || null,
      })
      .select("id, order_number, total_amount, shipping_cost")
      .single();

    if (orderError || !order) {
      throw new Error(orderError?.message || "Failed to save COD order.");
    }

    const orderItemsPayload = lineItems.map((li) => ({
      order_id: order.id,
      product_id: li.product.id,
      product_name: li.product.name,
      product_slug: li.product.slug,
      product_image: li.product.images[0] ?? null,
      unit_price: li.unitPrice,
      quantity: li.quantity,
      line_total: li.lineTotal,
    }));

    const { error: itemsError } = await admin
      .from("order_items")
      .insert(orderItemsPayload);

    if (itemsError) {
      throw new Error(itemsError.message);
    }

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      totalAmount: Number(order.total_amount),
      shippingCost: Number(order.shipping_cost),
      paymentMethod: "cod",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed.";
    if (message.startsWith("DATABASE_NOT_CONFIGURED")) {
      return NextResponse.json(
        {
          error:
            "Database is not configured. Add Supabase credentials to .env.local to enable live Cash on Delivery orders.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
