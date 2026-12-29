import { NextResponse } from "next/server";
import { z } from "zod";
import { revalidateCatalogCache } from "@/lib/cache-revalidation";
import { getAdminDbClient, verifyAdminAccess } from "@/lib/db/admin";
import { productInputSchema } from "@/lib/validators";

const quickPatchSchema = z.object({
  stock_quantity: z.number().int().min(0).optional(),
  is_featured: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { authorized } = await verifyAdminAccess();
  if (!authorized) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await params;
  const client = await getAdminDbClient();
  if (!client) {
    return NextResponse.json({ error: "Database unconfigured." }, { status: 503 });
  }

  const body = await request.json();

  // Support partial inventory/featured quick updates OR full product edit
  const isFullEdit = "name" in body && "regular_price" in body;
  if (isFullEdit) {
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data." },
        { status: 400 }
      );
    }
    const { data, error } = await client
      .from("products")
      .update({
        ...parsed.data,
        sku: parsed.data.sku || null,
        discount_price: parsed.data.discount_price ?? null,
        meta_title: parsed.data.meta_title || null,
        meta_description: parsed.data.meta_description || null,
      })
      .eq("id", id)
      .select("*, category:categories(*)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    revalidateCatalogCache();
    return NextResponse.json({ product: data });
  }

  const quick = quickPatchSchema.safeParse(body);
  if (!quick.success || Object.keys(quick.data).length === 0) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const { data, error } = await client
    .from("products")
    .update(quick.data)
    .eq("id", id)
    .select("*, category:categories(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalogCache();
  return NextResponse.json({ product: data });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { authorized } = await verifyAdminAccess();
  if (!authorized) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await params;
  const client = await getAdminDbClient();
  if (!client) {
    return NextResponse.json({ error: "Database unconfigured." }, { status: 503 });
  }

  const { error } = await client.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalogCache();
  return NextResponse.json({ deleted: true });
}
