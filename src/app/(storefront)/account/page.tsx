import { redirect } from "next/navigation";
import { Package } from "lucide-react";
import { getCurrentCustomerSession, getCustomerOrders } from "@/lib/db/orders";
import { buildMetadata } from "@/lib/seo";
import { formatPrice } from "@/lib/pricing";
import { AccountProfileClient } from "@/components/auth/AccountProfileClient";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "My Account",
  description: "Manage your ShopVanta profile and track order status.",
  path: "/account",
  noIndex: true,
});

export default async function AccountPage() {
  const session = await getCurrentCustomerSession();
  if (!session.userId || !session.profile) {
    redirect("/login?redirect=/account");
  }

  const orders = await getCustomerOrders(session.userId);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <AccountProfileClient profile={session.profile} />

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-neutral-950">
          Order History ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-10 text-center text-sm text-neutral-500">
            <Package className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
            You haven&apos;t placed any orders yet.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-neutral-950">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {new Date(order.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-neutral-100 px-3 py-1 uppercase text-neutral-800">
                      {order.payment_method} · {order.payment_status}
                    </span>
                    <span className="rounded-full bg-orange-50 px-3 py-1 capitalize text-orange-700">
                      {order.order_status}
                    </span>
                    <span className="font-display text-base font-extrabold text-neutral-950 ml-2">
                      {formatPrice(Number(order.total_amount))}
                    </span>
                  </div>
                </div>

                {order.order_items && order.order_items.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-neutral-600">
                    {order.order_items.map((item) => (
                      <li key={item.id} className="flex justify-between">
                        <span>
                          {item.product_name} × {item.quantity}
                        </span>
                        <span className="font-semibold text-neutral-900">
                          {formatPrice(Number(item.line_total))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
