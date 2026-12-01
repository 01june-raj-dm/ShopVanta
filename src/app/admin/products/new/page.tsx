import { getAdminCategories } from "@/lib/db/admin";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const categories = await getAdminCategories();
  return <ProductFormClient categories={categories} />;
}
