import { notFound } from "next/navigation";
import { getAdminCategories, getAdminDbClient } from "@/lib/db/admin";
import { ProductFormClient } from "@/components/admin/ProductFormClient";
import type { Product } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [client, categories] = await Promise.all([
    getAdminDbClient(),
    getAdminCategories(),
  ]);

  if (!client) notFound();

  const { data: product } = await client
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!product) notFound();

  return (
    <ProductFormClient
      categories={categories}
      existingProduct={product as Product}
    />
  );
}
