import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloatingButton } from "@/components/brand/WhatsAppFloatingButton";
import { getCategories } from "@/lib/db/catalog";
import { getCurrentCustomerSession } from "@/lib/db/orders";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, session] = await Promise.all([
    getCategories(),
    getCurrentCustomerSession(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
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
