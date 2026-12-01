import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { decrementOrderStock } from "@/lib/checkout-server";

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("x-razorpay-signature") || "";
    const rawBody = await request.text();

    if (!verifyRazorpayWebhookSignature({ rawBody, signature })) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 400 }
      );
    }

    const payload = JSON.parse(rawBody);
    const event = payload?.event as string | undefined;
    const paymentEntity = payload?.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id as string | undefined;
    const razorpayPaymentId = paymentEntity?.id as string | undefined;

    if (!razorpayOrderId) {
      return NextResponse.json({ received: true });
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json({ error: "Database unconfigured" }, { status: 503 });
    }

    const { data: order } = await admin
      .from("orders")
      .select("*, order_items(*)")
      .eq("razorpay_order_id", razorpayOrderId)
      .maybeSingle();

    if (!order) {
      return NextResponse.json({ received: true });
    }

    if (event === "payment.captured" && order.payment_status !== "paid") {
      const itemsToDecrement = (order.order_items ?? [])
        .filter((i: { product_id: string | null }) => Boolean(i.product_id))
        .map((i: { product_id: string; quantity: number }) => ({
          productId: i.product_id,
          quantity: Number(i.quantity),
        }));

      await decrementOrderStock(itemsToDecrement);

      await admin
        .from("orders")
        .update({
          payment_status: "paid",
          order_status: "confirmed",
          razorpay_payment_id: razorpayPaymentId ?? order.razorpay_payment_id,
        })
        .eq("id", order.id);
    } else if (event === "payment.failed" && order.payment_status === "pending") {
      await admin
        .from("orders")
        .update({ payment_status: "failed" })
        .eq("id", order.id);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
