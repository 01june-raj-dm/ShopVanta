"use client";

import React, { useState } from "react";
import { Edit, Plus, Trash2, Upload, X } from "lucide-react";
import { slugify } from "@/lib/validators";
import type { BlogPost } from "@/types/database";

export function AdminBlogsClient({ initialPosts }: { initialPosts: BlogPost[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Fashion");
  const [authorName, setAuthorName] = useState("ShopVanta Editorial");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("Fashion");
    setAuthorName("ShopVanta Editorial");
    setExcerpt("");
    setContent("");
    setFeaturedImage("");
    setImageAlt("");
    setIsPublished(true);
    setErrorMsg("");
  }

  function startEdit(post: BlogPost) {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setCategory(post.category);
    setAuthorName(post.author_name);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setFeaturedImage(post.featured_image || "");
    setImageAlt(post.image_alt || "");
    setIsPublished(post.is_published);
    setErrorMsg("");
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("bucket", "blog-images");
      formData.append("files", files[0]);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.urls?.[0]) {
        setFeaturedImage(data.urls[0]);
      } else {
        setErrorMsg(data.error || "Image upload failed.");
      }
    } catch {
      setErrorMsg("Network error uploading blog image.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      category: category.trim(),
      author_name: authorName.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      featured_image: featuredImage.trim() || null,
      image_alt: imageAlt.trim() || title.trim(),
      is_published: isPublished,
    };

    try {
      const endpoint = editingId
        ? `/api/admin/blogs/${editingId}`
        : "/api/admin/blogs";
      const res = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to save blog post.");
        setSaving(false);
        return;
      }

      if (editingId) {
        setPosts((prev) =>
          prev.map((p) => (p.id === editingId ? (data.post as BlogPost) : p))
        );
      } else {
        setPosts((prev) => [data.post as BlogPost, ...prev]);
      }
      resetForm();
    } catch {
      setErrorMsg("Network error saving blog post.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(post: BlogPost) {
    if (!window.confirm(`Delete article "${post.title}"?`)) return;
    const res = await fetch(`/api/admin/blogs/${post.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          Editorial CMS
        </span>
        <h1 className="font-display text-2xl font-extrabold text-neutral-950">
          Blog Management ({posts.length})
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-2xl border border-neutral-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-neutral-950">
              {editingId ? "Edit Blog Article" : "Publish New Blog Post"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-neutral-500 hover:text-neutral-950 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Article Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                }}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                SEO URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Category *
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Author Name *
              </label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Featured Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  placeholder="/images/blog/..."
                  className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-xs"
                />
                <label className="inline-flex items-center gap-1 rounded-xl bg-neutral-950 px-3 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Image Alt Text
              </label>
              <input
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Excerpt *
              </label>
              <textarea
                required
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Article Content (Markdown headings ## / ### supported) *
              </label>
              <textarea
                required
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-orange-600"
            />
            Publish immediately
          </label>

          {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-orange-600 text-xs font-bold text-white hover:bg-orange-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {saving
              ? "Saving..."
              : editingId
                ? "Update Article"
                : "Create Blog Post"}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 font-bold text-orange-700">
                    {post.category}
                  </span>
                  <span
                    className={`font-semibold ${
                      post.is_published ? "text-emerald-700" : "text-neutral-400"
                    }`}
                  >
                    {post.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 font-display text-sm font-bold text-neutral-950">
                  {post.title}
                </p>
                <p className="text-xs text-neutral-500">
                  By {post.author_name} · /{post.slug}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(post)}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:border-neutral-950 cursor-pointer"
                >
                  <Edit className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
