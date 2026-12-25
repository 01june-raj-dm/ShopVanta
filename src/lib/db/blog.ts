import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { FALLBACK_BLOG_POSTS } from "@/lib/seed-fallback";
import type { BlogPost } from "@/types/database";

export async function getBlogPosts(options?: {
  category?: string;
  query?: string;
  includeDrafts?: boolean;
}): Promise<BlogPost[]> {
  if (!isSupabaseConfigured()) {
    let posts = FALLBACK_BLOG_POSTS.slice();
    if (!options?.includeDrafts) {
      posts = posts.filter((p) => p.is_published);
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
    return posts.sort((a, b) => b.published_at.localeCompare(a.published_at));
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("blog_posts")
    .select("*")
    .order("published_at", { ascending: false });

  if (!options?.includeDrafts) {
    query = query.eq("is_published", true);
  }
  if (options?.category && options.category !== "All") {
    query = query.eq("category", options.category);
  }

  const { data, error } = await query;
  if (error || !data) {
    console.error("Failed to fetch blog posts:", error?.message);
    return [];
  }

  let posts = data as BlogPost[];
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

export async function getBlogPostBySlug(slug: string): Promise<{
  post: BlogPost | null;
  relatedPosts: BlogPost[];
}> {
  if (!isSupabaseConfigured()) {
    const post =
      FALLBACK_BLOG_POSTS.find((p) => p.slug === slug && p.is_published) ?? null;
    if (!post) return { post: null, relatedPosts: [] };

    const relatedPosts = FALLBACK_BLOG_POSTS.filter(
      (p) => p.is_published && p.slug !== slug
    ).slice(0, 3);
    return { post, relatedPosts };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase client unavailable while fetching blog post");
  }

  const { data: post, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch blog post:", error.message);
    throw new Error(`Failed to fetch blog post "${slug}": ${error.message}`);
  }

  if (!post) {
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
}
