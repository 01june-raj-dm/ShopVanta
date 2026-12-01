import { getAdminCategories } from "@/lib/db/admin";
import { getProducts } from "@/lib/db/catalog";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeInactive: true }),
    getAdminCategories(),
  ]);

  return (
    <AdminProductsClient initialProducts={products} categories={categories} />
  );
}
