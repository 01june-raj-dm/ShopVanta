import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isLocalAdminConfigured } from "@/lib/local-admin-auth";
import { AuthFormClient } from "@/components/auth/AuthFormClient";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Sign In",
  description: "Sign in to your ShopVanta customer or administrator account.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="text-center text-sm text-neutral-500">Loading...</div>}>
        <AuthFormClient
          mode="login"
          supabaseReady={isSupabaseConfigured()}
          localAdminReady={isLocalAdminConfigured()}
        />
      </Suspense>
    </div>
  );
}
