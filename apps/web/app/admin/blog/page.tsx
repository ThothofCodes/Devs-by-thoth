"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Plus, Pencil, Trash2, CheckCircle2, AlertCircle, X, Save } from "lucide-react";

interface AdminBlogPost {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  publishedAt: string;
  readingMinutes: number;
  body: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

const CATEGORIES = ["Engineering", "Process", "Security", "Compliance"];

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<AdminBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form state
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [category, setCategory] = useState("Engineering");
  const [publishedAt, setPublishedAt] = useState("");
  const [readingMinutes, setReadingMinutes] = useState("5");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      const res = await fetch("/api/admin/blog");
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch {
      console.error("Failed to fetch blog posts");
    } finally {
      setLoading(false);
    }
  }

  function startEdit(post: AdminBlogPost) {
    setEditingId(post.id);
    setSlug(post.slug);
    setTitle(post.title);
    setTagline(post.tagline);
    setCategory(post.category);
    setPublishedAt(post.publishedAt);
    setReadingMinutes(String(post.readingMinutes));
    setBody(post.body);
    setTags(post.tags.join(", "));
    setFeatured(post.featured);
    setPublished(post.published);
    setShowForm(true);
  }

  function cancelEdit() {
    setEditingId(null);
    setShowForm(false);
    resetForm();
  }

  function resetForm() {
    setSlug("");
    setTitle("");
    setTagline("");
    setCategory("Engineering");
    setPublishedAt("");
    setReadingMinutes("5");
    setBody("");
    setTags("");
    setFeatured(false);
    setPublished(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const url = editingId ? `/api/admin/blog/${editingId}` : "/api/admin/blog";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          title,
          tagline,
          category,
          publishedAt: publishedAt || new Date().toISOString().split("T")[0],
          readingMinutes: Number(readingMinutes) || 5,
          body,
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          featured,
          published,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: data.message || (editingId ? "Post updated." : "Post created.") });
        setShowForm(false);
        setEditingId(null);
        resetForm();
        fetchPosts();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to save post." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTogglePublished(post: AdminBlogPost) {
    try {
      const res = await fetch(`/api/admin/blog/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !post.published }),
      });
      if (res.ok) {
        fetchPosts();
      } else {
        const data = await res.json();
        setMessage({ type: "error", text: data.error || "Failed to toggle status." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred." });
    }
  }

  async function handleToggleFeatured(post: AdminBlogPost) {
    try {
      const res = await fetch(`/api/admin/blog/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !post.featured }),
      });
      if (res.ok) {
        fetchPosts();
      } else {
        const data = await res.json();
        setMessage({ type: "error", text: data.error || "Failed to toggle featured." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred." });
    }
  }

  async function handleDelete(id: string, postTitle: string) {
    if (!window.confirm(`Delete "${postTitle}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/blog/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMessage({ type: "success", text: "Post deleted." });
        fetchPosts();
      } else {
        const data = await res.json();
        setMessage({ type: "error", text: data.error || "Failed to delete." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred." });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-papyrus">Blog</h1>
          <p className="mt-2 text-sm text-papyrus-dim">
            Manage blog posts.{" "}
            <Link href="/blog" className="underline underline-offset-2 hover:text-papyrus">
              View /blog
            </Link>
          </p>
        </div>
        <Button
          onClick={() => {
            if (editingId) cancelEdit();
            else setShowForm(!showForm);
          }}
          size="sm"
        >
          {showForm ? (
            <>
              <X className="mr-2 h-4 w-4" />Cancel
            </>
          ) : (
            <>
              <Plus className="mr-2 h-4 w-4" />Add Blog Post
            </>
          )}
        </Button>
      </div>

      {message && (
        <Alert
          className={`mt-4 ${message.type === "success" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={message.type === "success" ? "text-green-700" : "text-red-700"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      {showForm && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg text-papyrus">{editingId ? "Edit Post" : "Add New Post"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="my-blog-post"
                    required
                    disabled={!!editingId}
                  />
                </div>
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="My Blog Post Title"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="tagline">Tagline</Label>
                <Input
                  id="tagline"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="A short summary of the post..."
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-md border border-papyrus-dim/20 bg-transparent px-3 py-2 text-sm text-papyrus"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="publishedAt">Publish Date</Label>
                  <Input
                    id="publishedAt"
                    type="date"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="readingMinutes">Read Time (min)</Label>
                  <Input
                    id="readingMinutes"
                    type="number"
                    min="1"
                    value={readingMinutes}
                    onChange={(e) => setReadingMinutes(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="M-Pesa, Node.js, Kenya"
                />
              </div>

              <div>
                <Label htmlFor="body">Body (markdown-ish)</Label>
                <Textarea
                  id="body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="## Heading&#10;&#10;Your post content here..."
                  rows={12}
                  required
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-papyrus-dim">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="h-4 w-4 rounded border-papyrus-dim/30"
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm text-papyrus-dim">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="h-4 w-4 rounded border-papyrus-dim/30"
                  />
                  Published
                </label>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {editingId ? "Update Post" : "Create Post"}
                    </>
                  )}
                </Button>
                {editingId && (
                  <Button type="button" variant="ghost" onClick={cancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="mt-8 text-center text-papyrus-dim">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="mt-8 text-center text-papyrus-dim">No blog posts yet. Add one above.</div>
      ) : (
        <div className="mt-8 space-y-4">
          {posts.map((post) => (
            <Card key={post.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-papyrus">{post.title}</h3>
                      <span className="rounded-full bg-papyrus-dim/20 px-2 py-0.5 text-xs text-papyrus-dim">
                        {post.category}
                      </span>
                      {!post.published && (
                        <span className="rounded-full bg-yellow-500/20 px-2 py-0.5 text-xs text-yellow-400">
                          Draft
                        </span>
                      )}
                      {post.featured && (
                        <span className="rounded-full bg-gold-bright/20 px-2 py-0.5 text-xs text-gold-bright">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-papyrus-dim">{post.tagline}</p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-papyrus-dim">
                      <span>{post.publishedAt}</span>
                      <span>·</span>
                      <span>{post.readingMinutes} min read</span>
                      <span>·</span>
                      <span>{post.tags.length} tags</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Published toggle */}
                    <button
                      type="button"
                      onClick={() => handleTogglePublished(post)}
                      title={post.published ? "Unpublish" : "Publish"}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        post.published ? "bg-teal" : "bg-papyrus-dim/30"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          post.published ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>

                    {/* Featured toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(post)}
                      title={post.featured ? "Unfeature" : "Feature"}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        post.featured ? "bg-gold" : "bg-papyrus-dim/30"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          post.featured ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>

                    <Button variant="ghost" size="sm" onClick={() => startEdit(post)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(post.id, post.title)}
                      disabled={deletingId === post.id}
                    >
                      {deletingId === post.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-red-400" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
