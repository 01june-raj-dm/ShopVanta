"use client";

import React, { useState } from "react";
import { formatPrice } from "@/lib/pricing";
import type { Order, OrderStatus, PaymentStatus } from "@/types/database";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  "pending",
  "paid",
  "failed",
  "refunded",
];

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: Order[];
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState("");

  async function updateOrder(
    orderId: string,
    patch: { order_status?: OrderStatus; payment_status?: PaymentStatus }
  ) {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? (data.order as Order) : o))
      );
    }
  }

  const filtered = statusFilter
    ? orders.filter((o) => o.order_status === statusFilter)
    : orders;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
            Fulfillment
          </span>
          <h1 className="font-display text-2xl font-extrabold text-neutral-950">
            Order Management ({orders.length})
          </h1>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center text-sm text-neutral-500">
            No orders found.
          </div>
        ) : (
          filtered.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-extrabold text-neutral-950">
                      {order.order_number}
                    </span>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-neutral-700">
                      {order.payment_method}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600">
                    <strong>{order.customer_name}</strong> · {order.customer_email} ·{" "}
                    {order.customer_phone}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {order.shipping_address}, {order.city}, {order.state} -{" "}
                    {order.pin_code}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-1">
                      Payment
                    </label>
                    <select
                      value={order.payment_status}
                      onChange={(e) =>
                        updateOrder(order.id, {
                          payment_status: e.target.value as PaymentStatus,
                        })
                      }
                      className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-semibold capitalize"
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-1">
                      Order Status
                    </label>
                    <select
                      value={order.order_status}
                      onChange={(e) =>
                        updateOrder(order.id, {
                          order_status: e.target.value as OrderStatus,
                        })
                      }
                      className="rounded-lg border border-orange-300 bg-orange-50 px-2.5 py-1.5 text-xs font-bold capitalize text-orange-800"
                    >
                      {ORDER_STATUSES.map((os) => (
                        <option key={os} value={os}>
                          {os}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-right pl-2">
                    <p className="text-[10px] font-bold uppercase text-neutral-400">
                      Total
                    </p>
                    <p className="font-display text-lg font-extrabold text-neutral-950">
                      {formatPrice(Number(order.total_amount))}
                    </p>
                  </div>
                </div>
              </div>

              {order.order_items && order.order_items.length > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                  {order.order_items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl bg-neutral-50 px-3 py-2"
                    >
                      <span className="truncate font-medium text-neutral-800">
                        {item.product_name} × {item.quantity}
                      </span>
                      <span className="font-bold text-neutral-950 ml-2">
                        {formatPrice(Number(item.line_total))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
