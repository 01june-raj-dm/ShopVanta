import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validators";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Supabase is not configured. Configure .env.local to store newsletter subscribers.",
        },
        { status: 503 }
      );
    }

    const client =
      createAdminSupabaseClient() || (await createServerSupabaseClient());
    if (!client) {
      return NextResponse.json(
        { error: "Database unavailable." },
        { status: 503 }
      );
    }

    const { error } = await client
      .from("newsletter_subscribers")
      .upsert(
        { email: parsed.data.email.toLowerCase() },
        { onConflict: "email" }
      );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        message: "You are subscribed to ShopVanta insider deals and releases!",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Subscription failed." },
      { status: 400 }
    );
  }
}
