import { NextResponse } from "next/server";
import { razorpayVerifySchema } from "@/lib/validators";
import { isRazorpayConfigured, verifyRazorpaySignature } from "@/lib/razorpay";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { decrementOrderStock } from "@/lib/checkout-server";

export async function POST(request: Request) {
  try {
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = razorpayVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Missing required Razorpay verification fields." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Database admin client is not configured." },
        { status: 503 }
      );
    }

    const { data: order, error: fetchError } = await admin
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", parsed.data.orderId)
      .eq("razorpay_order_id", parsed.data.razorpayOrderId)
      .maybeSingle();

    if (fetchError || !order) {
      return NextResponse.json(
        { error: "Matching order record not found." },
        { status: 404 }
      );
    }

    if (order.payment_status === "paid") {
      return NextResponse.json({
        verified: true,
        orderId: order.id,
        orderNumber: order.order_number,
      });
    }

    const isAuthentic = verifyRazorpaySignature({
      orderId: parsed.data.razorpayOrderId,
      paymentId: parsed.data.razorpayPaymentId,
      signature: parsed.data.razorpaySignature,
    });

    if (!isAuthentic) {
      await admin
        .from("orders")
        .update({ payment_status: "failed" })
        .eq("id", order.id);

      return NextResponse.json(
        {
          verified: false,
          error: "Razorpay signature verification failed. Payment rejected.",
        },
        { status: 400 }
      );
    }

    // Reserve stock atomically upon verified payment capture
    const itemsToDecrement = (order.order_items ?? [])
      .filter((i: { product_id: string | null }) => Boolean(i.product_id))
      .map((i: { product_id: string; quantity: number }) => ({
        productId: i.product_id,
        quantity: Number(i.quantity),
      }));

    await decrementOrderStock(itemsToDecrement);

    const { error: updateError } = await admin
      .from("orders")
      .update({
        payment_status: "paid",
        order_status: "confirmed",
        razorpay_payment_id: parsed.data.razorpayPaymentId,
        razorpay_signature: parsed.data.razorpaySignature,
      })
      .eq("id", order.id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return NextResponse.json({
      verified: true,
      orderId: order.id,
      orderNumber: order.order_number,
      totalAmount: Number(order.total_amount),
      shippingCost: Number(order.shipping_cost),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification error.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
