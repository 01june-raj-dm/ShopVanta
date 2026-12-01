import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isRazorpayConfigured } from "@/lib/razorpay";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "shopvanta",
    timestamp: new Date().toISOString(),
    integrations: {
      supabaseConfigured: isSupabaseConfigured(),
      razorpayConfigured: isRazorpayConfigured(),
    },
  });
}
