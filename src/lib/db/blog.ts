import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { FALLBACK_BLOG_POSTS } from "@/lib/seed-fallback";
import type { BlogPost } from "@/types/database";

const PUBLIC_BLOG_REVALIDATE_SECONDS = 300;

const getCachedPublishedBlogPosts = unstable_cache(
  async (): Promise<BlogPost[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (error || !data) {
      console.error("Failed to fetch blog posts:", error?.message);
      return [];
    }

    return data as BlogPost[];
  },
  ["public-blog-posts"],
  { revalidate: PUBLIC_BLOG_REVALIDATE_SECONDS, tags: ["blog"] }
);

export async function getBlogPosts(options?: {
  category?: string;
  query?: string;
  includeDrafts?: boolean;
}): Promise<BlogPost[]> {
  let posts: BlogPost[];

  if (!isSupabaseConfigured()) {
    posts = FALLBACK_BLOG_POSTS.slice();
    if (!options?.includeDrafts) {
      posts = posts.filter((p) => p.is_published);
    }
    posts.sort((a, b) => b.published_at.localeCompare(a.published_at));
  } else if (!options?.includeDrafts) {
    posts = await getCachedPublishedBlogPosts();
  } else {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .order("published_at", { ascending: false });

    if (error || !data) {
      console.error("Failed to fetch blog posts:", error?.message);
      return [];
    }

    posts = data as BlogPost[];
  }

  if (options?.category && options.category !== "All") {
    posts = posts.filter(
      (p) => p.category.toLowerCase() === options.category!.toLowerCase()
    );
  }
  if (options?.query?.trim()) {
    const q = options.query.trim().toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q)
    );
  }
  return posts;
}

const getCachedBlogPostBySlug = unstable_cache(
  async (
    slug: string
  ): Promise<{
    post: BlogPost | null;
    relatedPosts: BlogPost[];
  }> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return { post: null, relatedPosts: [] };

    const { data: post, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !post) {
      return { post: null, relatedPosts: [] };
    }

    const { data: related } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("is_published", true)
      .neq("slug", slug)
      .order("published_at", { ascending: false })
      .limit(3);

    return {
      post: post as BlogPost,
      relatedPosts: (related as BlogPost[]) ?? [],
    };
  },
  ["public-blog-post-by-slug"],
  { revalidate: PUBLIC_BLOG_REVALIDATE_SECONDS, tags: ["blog"] }
);

export const getBlogPostBySlug = cache(
  async (
    slug: string
  ): Promise<{
    post: BlogPost | null;
    relatedPosts: BlogPost[];
  }> => {
    if (!isSupabaseConfigured()) {
      const post =
        FALLBACK_BLOG_POSTS.find((p) => p.slug === slug && p.is_published) ?? null;
      if (!post) return { post: null, relatedPosts: [] };

      const relatedPosts = FALLBACK_BLOG_POSTS.filter(
        (p) => p.is_published && p.slug !== slug
      ).slice(0, 3);
      return { post, relatedPosts };
    }

    return getCachedBlogPostBySlug(slug);
  }
);
