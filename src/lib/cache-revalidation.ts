import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Invalidates cached storefront catalog data (categories, products, reviews)
 * after an admin mutation or newly submitted review.
 */
export function revalidateCatalogCache() {
  try {
    revalidateTag("catalog", "max");
    revalidateTag("categories", "max");
    revalidateTag("products", "max");
    revalidateTag("reviews", "max");
    revalidatePath("/", "layout");
    revalidatePath("/shop");
    revalidatePath("/categories");
    revalidatePath("/sitemap.xml");
  } catch {
    // No-op when executed outside a Next.js request/runtime store (e.g. unit tests).
  }
}

/**
 * Invalidates cached editorial blog posts after an admin mutation.
 */
export function revalidateBlogCache() {
  try {
    revalidateTag("blog", "max");
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
  } catch {
    // No-op outside Next.js request context.
  }
}
