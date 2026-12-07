import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ChevronRight, User } from "lucide-react";
import { getBlogPostBySlug } from "@/lib/db/blog";
import { isOptimizableImageSrc } from "@/lib/image-utils";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildMetadata,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ShareButtons } from "@/components/storefront/ShareButtons";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await getBlogPostBySlug(slug);
  if (!post) {
    return buildMetadata({
      title: "Article Not Found",
      description: "The requested blog article could not be found.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  const title = post.meta_title || post.title;

  return buildMetadata({
    title,
    description: post.meta_description || post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.featured_image,
    type: "article",
    absoluteTitle: title.toLowerCase().includes("shopvanta"),
  });
}

function renderContentBlocks(content: string) {
  return content.split(/\n{2,}/).map((block, index) => {
    const trimmed = block.trim();
    if (trimmed.startsWith("### ")) {
      return (
        <h3
          key={index}
          className="mt-8 mb-3 font-display text-xl font-bold text-neutral-950"
        >
          {trimmed.replace(/^###\s+/, "")}
        </h3>
      );
    }
    if (trimmed.startsWith("## ")) {
      return (
        <h2
          key={index}
          className="mt-10 mb-4 font-display text-2xl font-extrabold text-neutral-950"
        >
          {trimmed.replace(/^##\s+/, "")}
        </h2>
      );
    }
    return (
      <p key={index} className="mb-4 text-base leading-relaxed text-neutral-700">
        {trimmed}
      </p>
    );
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { post, relatedPosts } = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const breadcrumbData = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <JsonLd data={buildBlogPostingJsonLd(post)} />
      <JsonLd data={breadcrumbData} />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500"
      >
        <Link href="/" className="hover:text-orange-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/blog" className="hover:text-orange-600">
          Blog
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-neutral-950 line-clamp-1">
          {post.title}
        </span>
      </nav>

      <header className="space-y-4">
        <span className="inline-flex rounded-full bg-orange-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
          {post.category}
        </span>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl">
          {post.title}
        </h1>
        <p className="text-lg text-neutral-600">{post.excerpt}</p>

        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-neutral-200 py-4 text-xs text-neutral-500">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-900">
              <User className="h-4 w-4 text-orange-600" />
              {post.author_name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {new Date(post.published_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <ShareButtons title={post.title} urlPath={`/blog/${post.slug}`} />
        </div>
      </header>

      {post.featured_image && (
        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-100">
          <Image
            src={post.featured_image}
            alt={post.image_alt || post.title}
            fill
            sizes="(max-width: 1024px) 100vw, 896px"
            priority
            unoptimized={!isOptimizableImageSrc(post.featured_image)}
            className="object-cover"
          />
        </div>
      )}

      <div className="max-w-none">{renderContentBlocks(post.content)}</div>

      {relatedPosts.length > 0 && (
        <section className="border-t border-neutral-200 pt-12 space-y-6">
          <h2 className="font-display text-2xl font-extrabold text-neutral-950">
            Related Articles
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.id}
                href={`/blog/${rel.slug}`}
                className="group rounded-2xl border border-neutral-200 bg-white p-4 hover:border-orange-500 transition-colors"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                  {rel.category}
                </span>
                <h3 className="mt-1.5 font-display text-base font-bold text-neutral-950 group-hover:text-orange-600 line-clamp-2">
                  {rel.title}
                </h3>
                <p className="mt-2 text-xs text-neutral-500 line-clamp-2">
                  {rel.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
