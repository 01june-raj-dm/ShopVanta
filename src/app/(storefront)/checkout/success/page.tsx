import Link from "next/link";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Order Confirmed",
  description: "Thank you for shopping with ShopVanta.",
  path: "/checkout/success",
  noIndex: true,
});

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const orderId = typeof sp.orderId === "string" ? sp.orderId : "";
  const orderNumberParam =
    typeof sp.orderNumber === "string" ? sp.orderNumber : "";
  const method = typeof sp.method === "string" ? sp.method : "cod";

  let orderDetails: {
    order_number: string;
    total_amount: number;
    payment_method: string;
    payment_status: string;
    order_status: string;
    customer_name: string;
    city: string;
  } | null = null;

  if (orderId) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data } = await admin
        .from("orders")
        .select(
          "order_number, total_amount, payment_method, payment_status, order_status, customer_name, city"
        )
        .eq("id", orderId)
        .maybeSingle();
      orderDetails = data;
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 sm:p-12 text-center shadow-sm space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
          <CheckCircle2 className="h-9 w-9 text-emerald-600" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Order Confirmation
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-neutral-950">
            Thank You{orderDetails ? `, ${orderDetails.customer_name}` : ""}!
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Your order{" "}
            <strong className="font-mono text-neutral-950">
              {orderDetails?.order_number || orderNumberParam || "Confirmed"}
            </strong>{" "}
            has been recorded in our system.
          </p>
        </div>

        {orderDetails && (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-neutral-500">Order Total</span>
              <span className="font-bold text-neutral-950">
                {formatPrice(Number(orderDetails.total_amount))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Payment Method</span>
              <span className="font-semibold uppercase text-neutral-900">
                {orderDetails.payment_method}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Payment Status</span>
              <span className="font-semibold capitalize text-emerald-700">
                {orderDetails.payment_status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Destination</span>
              <span className="font-medium text-neutral-900">{orderDetails.city}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/account"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 px-6 text-sm font-semibold text-neutral-900 hover:border-neutral-950"
          >
            <Package className="h-4 w-4" />
            Track Orders
          </Link>
          <Link
            href="/shop"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-orange-600 px-6 text-sm font-bold text-white hover:bg-orange-700"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {method === "cod" && (
          <p className="text-xs text-neutral-500">
            Please keep cash or UPI ready at the time of delivery.
          </p>
        )}
      </div>
    </div>
  );
}
