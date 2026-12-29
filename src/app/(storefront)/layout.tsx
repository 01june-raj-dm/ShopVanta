import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloatingButton } from "@/components/brand/WhatsAppFloatingButton";
import { getCategories } from "@/lib/db/catalog";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getCategories();
  const headerCategories = categories.map(
    ({ id, name, slug, product_count }) => ({
      id,
      name,
      slug,
      product_count,
    })
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={headerCategories} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
      <WhatsAppFloatingButton />
    </div>
  );
}
