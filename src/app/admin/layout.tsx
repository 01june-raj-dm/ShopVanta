import { redirect } from "next/navigation";
import { verifyAdminAccess } from "@/lib/db/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard | ShopVanta",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { authorized, profile } = await verifyAdminAccess();
  if (!authorized || !profile) {
    redirect("/login?redirect=/admin");
  }

  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-neutral-50">
      <AdminSidebar adminEmail={profile.email} />
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
        {!supabaseReady && (
          <div className="mb-6 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-neutral-800">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500 inline-block" />
              <span>
                <strong>Preview Catalog Mode:</strong> Connect Supabase PostgreSQL in{" "}
                <code className="font-mono font-semibold text-orange-700">.env.local</code>{" "}
                (or production environment variables) to enable live database mutations,
                authentication, and storage.
              </span>
            </span>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
