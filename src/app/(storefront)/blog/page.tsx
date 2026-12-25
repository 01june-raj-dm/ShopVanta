import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar, User, ArrowRight } from "lucide-react";
import { getBlogPosts } from "@/lib/db/blog";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasCategoryParam =
    typeof sp.category === "string" &&
    sp.category.trim().length > 0 &&
    sp.category !== "All";

  return buildMetadata({
    title: "Editorial Blog — Style, Tech & Living Guides",
    description:
      "Explore expert buying guides, capsule wardrobe tips, skincare science, smart tech reviews, and modern living inspiration from ShopVanta.",
    path: "/blog",
    noIndex: hasCategoryParam,
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const activeCategory =
    typeof sp.category === "string" ? sp.category : "All";
  const allPosts = await getBlogPosts();
  const categories = [
    "All",
    ...Array.from(new Set(allPosts.map((p) => p.category))),
  ];
  const posts =
    activeCategory === "All"
      ? allPosts
      : allPosts.filter(
          (p) => p.category.toLowerCase() === activeCategory.toLowerCase()
        );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          ShopVanta Journal
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          Stories, Buying Guides &amp; Smart Living
        </h1>
        <p className="mt-3 text-base text-neutral-600">
          Actionable editorial guides on fashion styling, audio hardware, home interiors, and clean skincare.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => {
          const isCurrent = cat.toLowerCase() === activeCategory.toLowerCase();
          return (
            <Link
              key={cat}
              href={
                cat === "All"
                  ? "/blog"
                  : `/blog?category=${encodeURIComponent(cat)}`
              }
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                isCurrent
                  ? "bg-neutral-950 text-white"
                  : "border border-neutral-200 bg-white text-neutral-700 hover:border-orange-500 hover:text-orange-600"
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </div>

      {posts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 p-12 text-center text-sm text-neutral-500">
          No published articles found in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-100"
              >
                <Image
                  src={post.featured_image || "/images/og-default.jpg"}
                  alt={post.image_alt || post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  unoptimized={!isOptimizableImageSrc(post.featured_image || "/images/og-default.jpg")}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <span className="inline-flex w-fit rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-600">
                  {post.category}
                </span>

                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-3 font-display text-xl font-extrabold leading-snug text-neutral-950 group-hover:text-orange-600 transition-colors"
                >
                  {post.title}
                </Link>

                <p className="mt-2 text-sm text-neutral-600 line-clamp-3">
                  {post.excerpt}
                </p>

                <div className="mt-auto pt-5 flex items-center justify-between border-t border-neutral-100 text-xs text-neutral-500">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-orange-600" />
                      {post.author_name}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(post.published_at).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 font-bold text-neutral-950 group-hover:text-orange-600"
                  >
                    Read
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
