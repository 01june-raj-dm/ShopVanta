import { NextResponse } from "next/server";
import { revalidateCatalogCache } from "@/lib/cache-revalidation";
import { getAdminDbClient, verifyAdminAccess } from "@/lib/db/admin";
import { categoryInputSchema } from "@/lib/validators";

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
  const parsed = categoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category data." },
      { status: 400 }
    );
  }

  const { data, error } = await client
    .from("categories")
    .update({
      ...parsed.data,
      image_url: parsed.data.image_url || null,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalogCache();
  return NextResponse.json({ category: data });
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

  const { error } = await client.from("categories").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateCatalogCache();
  return NextResponse.json({ deleted: true });
}
