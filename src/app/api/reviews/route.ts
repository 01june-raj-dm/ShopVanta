import { NextResponse } from "next/server";
import { revalidateCatalogCache } from "@/lib/cache-revalidation";
import { reviewSchema } from "@/lib/validators";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured. Add Supabase credentials in .env.local to publish product reviews.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review payload." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to submit a verified customer review." },
        { status: 401 }
      );
    }

    const { data: review, error } = await supabase
      .from("product_reviews")
      .insert({
        product_id: parsed.data.productId,
        customer_id: user.id,
        author_name: parsed.data.authorName,
        rating: parsed.data.rating,
        title: parsed.data.title,
        comment: parsed.data.comment,
        is_verified_purchase: false,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateCatalogCache();
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save review." },
      { status: 400 }
    );
  }
}
