import { NextResponse } from "next/server";
import { revalidateBlogCache } from "@/lib/cache-revalidation";
import { getAdminDbClient, verifyAdminAccess } from "@/lib/db/admin";
import { blogPostInputSchema } from "@/lib/validators";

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
    .from("blog_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ posts: data ?? [] });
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
  const parsed = blogPostInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid blog article." },
      { status: 400 }
    );
  }

  const { data, error } = await client
    .from("blog_posts")
    .insert({
      ...parsed.data,
      featured_image: parsed.data.featured_image || null,
      meta_title: parsed.data.meta_title || null,
      meta_description: parsed.data.meta_description || null,
      published_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateBlogCache();
  return NextResponse.json({ post: data }, { status: 201 });
}
