import { NextResponse } from "next/server";
import { revalidateCatalogCache } from "@/lib/cache-revalidation";
import { getAdminDbClient, verifyAdminAccess } from "@/lib/db/admin";
import { productInputSchema } from "@/lib/validators";

export async function GET() {
  const { authorized } = await verifyAdminAccess();
  if (!authorized) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const client = await getAdminDbClient();
  if (!client) {
    return NextResponse.json({ error: "Database unconfigured." }, { status: 503 });
  }

  const { data, error } = await client
    .from("products")
    .select("*, category:categories(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ products: data ?? [] });
}

export async function POST(request: Request) {
  const { authorized } = await verifyAdminAccess();
  if (!authorized) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const client = await getAdminDbClient();
  if (!client) {
    return NextResponse.json({ error: "Database unconfigured." }, { status: 503 });
  }

  const body = await request.json();
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product payload." },
      { status: 400 }
    );
  }

  const { data, error } = await client
    .from("products")
    .insert({
      ...parsed.data,
      sku: parsed.data.sku || null,
      discount_price: parsed.data.discount_price ?? null,
      meta_title: parsed.data.meta_title || null,
      meta_description: parsed.data.meta_description || null,
    })
    .select("*, category:categories(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalogCache();
  return NextResponse.json({ product: data }, { status: 201 });
}
