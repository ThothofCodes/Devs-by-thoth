import { NextRequest, NextResponse } from "next/server";
import {
  getAllPosts,
  createPost,
} from "@/lib/admin-blog";

export async function GET() {
  const posts = await getAllPosts();
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { slug, title, tagline, category, publishedAt, readingMinutes, body: postBody, tags, featured, published } = body;

  if (!slug || !title || !tagline || !category || !postBody) {
    return NextResponse.json(
      { error: "Missing required fields: slug, title, tagline, category, body" },
      { status: 400 },
    );
  }

  try {
    const post = await createPost({
      slug,
      title,
      tagline,
      category,
      publishedAt: publishedAt || new Date().toISOString().split("T")[0],
      readingMinutes: readingMinutes || 5,
      body: postBody,
      tags: tags || [],
      featured: featured || false,
      published: published || false,
    });

    return NextResponse.json({ post, message: "Blog post created." }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create post.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
