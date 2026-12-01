import { getAdminCustomers } from "@/lib/db/admin";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomers();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          Directory
        </span>
        <h1 className="font-display text-2xl font-extrabold text-neutral-950">
          Customers ({customers.length})
        </h1>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-neutral-200 bg-neutral-50 uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Orders</th>
                <th className="px-4 py-3 text-right">Lifetime Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-bold text-neutral-950">
                    {c.full_name || "—"}
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{c.email}</td>
                  <td className="px-4 py-3 text-neutral-600">{c.phone || "—"}</td>
                  <td className="px-4 py-3 text-neutral-500">
                    {c.city ? `${c.city}, ${c.state || ""}` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                        c.role === "admin"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {c.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {c.order_count}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-neutral-950">
                    {formatPrice(c.total_spent)}
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-neutral-500">
                    No registered customers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
