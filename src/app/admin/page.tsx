import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  MessageSquare,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { getAdminDashboardData } from "@/lib/db/admin";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardData();

  const kpis = [
    {
      label: "Total Revenue",
      value: formatPrice(stats.totalRevenue),
      icon: IndianRupee,
      href: "/admin/orders",
      accent: "bg-orange-600 text-white",
    },
    {
      label: "Total Orders",
      value: String(stats.totalOrders),
      icon: ShoppingCart,
      href: "/admin/orders",
      accent: "bg-neutral-950 text-white",
    },
    {
      label: "Total Products",
      value: String(stats.totalProducts),
      icon: Package,
      href: "/admin/products",
      accent: "bg-white text-neutral-950 border border-neutral-200",
    },
    {
      label: "Total Customers",
      value: String(stats.totalCustomers),
      icon: Users,
      href: "/admin/customers",
      accent: "bg-white text-neutral-950 border border-neutral-200",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Command Center
          </span>
          <h1 className="font-display text-3xl font-extrabold text-neutral-950">
            Admin Dashboard Overview
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {stats.unreadMessages > 0 && (
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-2 rounded-full border border-orange-300 bg-orange-50 px-4 py-2 text-xs font-bold text-orange-700"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {stats.unreadMessages} Unread Messages
            </Link>
          )}
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition-colors"
          >
            + Add New Product
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className={`rounded-2xl p-6 transition-transform hover:-translate-y-0.5 shadow-xs ${kpi.accent}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                  {kpi.label}
                </span>
                <Icon className="h-5 w-5 opacity-80" />
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold">
                {kpi.value}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Recent Orders */}
        <section className="lg:col-span-7 rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-neutral-950">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:underline"
            >
              Manage Orders <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">
              No orders placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500 uppercase">
                    <th className="py-2.5 pr-3">Order #</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Payment</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 pr-3 font-mono font-bold text-neutral-950">
                        {order.order_number}
                      </td>
                      <td className="py-3 pr-3">{order.customer_name}</td>
                      <td className="py-3 pr-3 uppercase">
                        {order.payment_method} ({order.payment_status})
                      </td>
                      <td className="py-3 pr-3 capitalize">
                        <span className="rounded-full bg-orange-50 px-2.5 py-0.5 font-semibold text-orange-700">
                          {order.order_status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold text-neutral-950">
                        {formatPrice(Number(order.total_amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Low Stock Alert */}
        <section className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-neutral-950">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Low Stock Alerts
            </h2>
            <Link
              href="/admin/inventory"
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              Inventory
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">
              All products have healthy stock levels (&gt; 10 units).
            </p>
          ) : (
            <ul className="divide-y divide-neutral-100 text-xs">
              {stats.lowStockProducts.map((prod) => (
                <li
                  key={prod.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-neutral-950">
                      {prod.name}
                    </p>
                    <p className="text-neutral-500">{prod.category?.name}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 font-bold ${
                      prod.stock_quantity === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {prod.stock_quantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
