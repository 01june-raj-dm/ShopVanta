import { getAdminCategories } from "@/lib/db/admin";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();
  return <AdminCategoriesClient initialCategories={categories} />;
}
