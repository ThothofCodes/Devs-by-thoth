/**
 * admin-blog.ts — Server-side blog post storage for the admin panel.
 *
 * Blog posts are stored as a JSON file in .data/blog-posts.json.
 * The static BLOG_POSTS in lib/blog.ts remains the source of truth for
 * the public blog listing. Admin-managed posts live here and can be
 * promoted to the public listing by setting published: true.
 */

import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export type AdminBlogPost = {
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
};

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "blog-posts.json");

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

async function readPosts(): Promise<AdminBlogPost[]> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writePosts(posts: AdminBlogPost[]) {
  await ensureDataDir();
  await fs.writeFile(DATA_FILE, JSON.stringify(posts, null, 2), "utf-8");
}

export async function getAllPosts(): Promise<AdminBlogPost[]> {
  return readPosts();
}

export async function getPostById(id: string): Promise<AdminBlogPost | undefined> {
  const posts = await readPosts();
  return posts.find((p) => p.id === id);
}

export async function createPost(
  data: Omit<AdminBlogPost, "id" | "createdAt" | "updatedAt">,
): Promise<AdminBlogPost> {
  const posts = await readPosts();

  // Reject duplicate slugs
  if (posts.some((p) => p.slug === data.slug)) {
    throw new Error(`A post with slug "${data.slug}" already exists.`);
  }

  const now = new Date().toISOString();
  const post: AdminBlogPost = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  posts.push(post);
  await writePosts(posts);
  return post;
}

export async function updatePost(
  id: string,
  data: Partial<Omit<AdminBlogPost, "id" | "createdAt" | "updatedAt">>,
): Promise<AdminBlogPost | undefined> {
  const posts = await readPosts();
  const idx = posts.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;
  const existing = posts[idx]!;

  // Reject duplicate slugs if slug is being changed
  if (data.slug && data.slug !== existing.slug) {
    if (posts.some((p) => p.slug === data.slug)) {
      throw new Error(`A post with slug "${data.slug}" already exists.`);
    }
  }

  posts[idx] = {
    id: existing.id,
    slug: data.slug ?? existing.slug,
    title: data.title ?? existing.title,
    tagline: data.tagline ?? existing.tagline,
    category: data.category ?? existing.category,
    publishedAt: data.publishedAt ?? existing.publishedAt,
    readingMinutes: data.readingMinutes ?? existing.readingMinutes,
    body: data.body ?? existing.body,
    tags: data.tags ?? existing.tags,
    featured: data.featured ?? existing.featured,
    published: data.published ?? existing.published,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writePosts(posts);
  return posts[idx];
}

export async function deletePost(id: string): Promise<boolean> {
  const posts = await readPosts();
  const idx = posts.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  posts.splice(idx, 1);
  await writePosts(posts);
  return true;
}
