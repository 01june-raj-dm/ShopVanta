import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validators";
import { createRazorpayOrder, isRazorpayConfigured } from "@/lib/razorpay";
import {
  generateOrderNumber,
  prepareValidatedOrder,
  resolveAuthenticatedCustomerId,
} from "@/lib/checkout-server";

export async function POST(request: Request) {
  try {
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Razorpay payment gateway is not configured in environment variables (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET). Payment simulation is disabled.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    if (parsed.data.paymentMethod !== "razorpay") {
      return NextResponse.json(
        { error: "Invalid payment method for Razorpay endpoint." },
        { status: 400 }
      );
    }

    const { admin, lineItems, totals } = await prepareValidatedOrder(
      parsed.data.items
    );
    const customerId = await resolveAuthenticatedCustomerId();
    const orderNumber = generateOrderNumber();

    const rzpOrder = await createRazorpayOrder({
      amountInInr: totals.totalAmount,
      receipt: orderNumber,
      notes: {
        customer_email: parsed.data.email,
        order_number: orderNumber,
      },
    });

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
        payment_method: "razorpay",
        payment_status: "pending",
        order_status: "pending",
        razorpay_order_id: rzpOrder.id,
        notes: parsed.data.notes || null,
      })
      .select("id, order_number")
      .single();

    if (orderError || !order) {
      throw new Error(orderError?.message || "Failed to persist pending order.");
    }

    const { error: itemsError } = await admin.from("order_items").insert(
      lineItems.map((li) => ({
        order_id: order.id,
        product_id: li.product.id,
        product_name: li.product.name,
        product_slug: li.product.slug,
        product_image: li.product.images[0] ?? null,
        unit_price: li.unitPrice,
        quantity: li.quantity,
        line_total: li.lineTotal,
      }))
    );

    if (itemsError) {
      throw new Error(itemsError.message);
    }

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
      totalAmount: totals.totalAmount,
      shippingCost: totals.shippingCost,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to initiate Razorpay payment.";
    if (message.startsWith("DATABASE_NOT_CONFIGURED")) {
      return NextResponse.json(
        {
          error:
            "Supabase database is not configured. Configure .env.local to process live orders.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
