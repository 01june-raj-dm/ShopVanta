import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminDbClient, verifyAdminAccess } from "@/lib/db/admin";

const orderUpdateSchema = z.object({
  order_status: z
    .enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"])
    .optional(),
  payment_status: z
    .enum(["pending", "paid", "failed", "refunded"])
    .optional(),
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
  const parsed = orderUpdateSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  }

  const { data, error } = await client
    .from("orders")
    .update(parsed.data)
    .eq("id", id)
    .select("*, order_items(*)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ order: data });
}
