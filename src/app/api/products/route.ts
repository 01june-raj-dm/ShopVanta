import { NextResponse } from "next/server";
import { getProducts } from "@/lib/db/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || undefined;
  const categorySlug = searchParams.get("category") || undefined;
  const limitRaw = searchParams.get("limit");
  const limit = limitRaw ? Math.min(50, Math.max(1, Number(limitRaw))) : undefined;

  const products = await getProducts({
    query: q,
    categorySlug,
    limit,
  });

  return NextResponse.json({ products });
}
