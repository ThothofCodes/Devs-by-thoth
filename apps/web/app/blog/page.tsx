import { BLOG_POSTS, FEATURED_BLOG_POSTS } from "@/lib/blog";
import { BlogSearch } from "@/components/blog-search";

export const metadata = { title: "Blog — Devs by Thoth" };

export default function BlogPage() {
  const allPosts = BLOG_POSTS;

  return (
    <div className="mx-auto max-w-5xl px-6 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
        Blog
      </p>
      <h1 className="mt-3 font-display text-3xl font-black text-papyrus md:text-4xl">
        Writing software that works.
      </h1>
      <p className="mt-4 max-w-xl text-papyrus-dim">
        Deep dives on engineering, compliance, and the constraints that make
        software resilient.
      </p>

      <BlogSearch posts={allPosts} />
    </div>
  );
}
