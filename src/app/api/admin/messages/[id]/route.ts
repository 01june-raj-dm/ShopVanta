import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminDbClient, verifyAdminAccess } from "@/lib/db/admin";

const msgPatchSchema = z.object({
  status: z.enum(["new", "read", "replied", "archived"]),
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
  const parsed = msgPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid message status." }, { status: 400 });
  }

  const { data, error } = await client
    .from("contact_messages")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ message: data });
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

  const { error } = await client.from("contact_messages").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
