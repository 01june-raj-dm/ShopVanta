import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import type { Category } from "@/types/database";

export function CategoryCard({ category }: { category: Category }) {
  const imageSrc = category.image_url || "/images/og-default.jpg";

  return (
    <Link
      href={`/category/${category.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/60 hover:shadow-xl"
    >
      <div className="relative aspect-[11/9] w-full overflow-hidden bg-neutral-100">
        <Image
          src={imageSrc}
          alt={category.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          loading="lazy"
          unoptimized={!isOptimizableImageSrc(imageSrc)}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {typeof category.product_count === "number" && (
          <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-neutral-950 shadow-xs">
            {category.product_count} Items
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="font-display text-base font-bold text-neutral-950 group-hover:text-orange-600 transition-colors">
            {category.name}
          </h3>
          <p className="mt-1 text-xs text-neutral-500 line-clamp-2">
            {category.description}
          </p>
        </div>

        <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-950 group-hover:text-orange-600">
          <span>Shop</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}
