import { getAdminBlogPosts } from "@/lib/db/admin";
import { AdminBlogsClient } from "@/components/admin/AdminBlogsClient";

export const dynamic = "force-dynamic";

export default async function AdminBlogsPage() {
  const posts = await getAdminBlogPosts();
  return <AdminBlogsClient initialPosts={posts} />;
}
