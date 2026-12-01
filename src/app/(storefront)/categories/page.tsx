import { getCategories } from "@/lib/db/catalog";
import { buildMetadata } from "@/lib/seo";
import { CategoryCard } from "@/components/storefront/CategoryCard";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "All Product Categories",
  description:
    "Explore all 8 ShopVanta shopping categories: Men's Fashion, Women's Fashion, Electronics, Beauty & Personal Care, Home & Living, Shoes & Footwear, Accessories, and Kids Collection.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          Curated Departments
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          Browse All Categories
        </h1>
        <p className="mt-3 text-base text-neutral-600">
          Eight thoughtfully curated departments built around modern everyday life—each with dedicated filters, transparent pricing, and verified stock.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => (
          <CategoryCard key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  );
}
