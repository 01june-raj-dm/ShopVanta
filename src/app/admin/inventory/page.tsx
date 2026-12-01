import { getProducts } from "@/lib/db/catalog";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const products = await getProducts({ includeInactive: true });
  return <AdminInventoryClient initialProducts={products} />;
}
