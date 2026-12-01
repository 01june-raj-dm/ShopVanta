import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AuthFormClient } from "@/components/auth/AuthFormClient";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Create Account",
  description: "Register a ShopVanta customer account for fast checkout and order tracking.",
  path: "/register",
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="text-center text-sm text-neutral-500">Loading...</div>}>
        <AuthFormClient mode="register" supabaseReady={isSupabaseConfigured()} />
      </Suspense>
    </div>
  );
}
