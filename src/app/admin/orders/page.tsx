import { getAdminOrders } from "@/lib/db/admin";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();
  return <AdminOrdersClient initialOrders={orders} />;
}
