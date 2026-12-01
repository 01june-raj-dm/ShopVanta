import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloatingButton } from "@/components/brand/WhatsAppFloatingButton";
import { getCategories } from "@/lib/db/catalog";
import { getCurrentCustomerSession } from "@/lib/db/orders";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, session] = await Promise.all([
    getCategories(),
    getCurrentCustomerSession(),
  ]);

  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col">
      {!supabaseReady && (
        <div className="bg-neutral-950 text-white text-xs py-2 px-4 text-center border-b border-neutral-800">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-orange-500 inline-block" />
            <span>
              <strong>Preview Catalog Mode:</strong> Connect Supabase PostgreSQL in{" "}
              <code className="font-mono text-orange-400">.env.local</code> to enable
              live database mutations, authentication, and storage.
            </span>
          </span>
        </div>
      )}
      <Header
        categories={categories}
        userEmail={session.email}
        userName={session.profile?.full_name ?? null}
        isAdmin={session.isAdmin}
      />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
      <WhatsAppFloatingButton />
    </div>
  );
}
