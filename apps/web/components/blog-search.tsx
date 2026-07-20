"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { BlogPost } from "@/lib/blog";

interface BlogSearchProps {
  posts: BlogPost[];
}

export function BlogSearch({ posts }: BlogSearchProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return posts;
    const q = query.toLowerCase();
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [query, posts]);

  const featured = filtered.filter((p) => p.featured);
  const rest = filtered.filter((p) => !p.featured);

  return (
    <>
      {/* ── Search ── */}
      <div className="relative mt-12 max-w-md">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-papyrus-dim"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts…"
          className="h-10 w-full rounded-lg border border-papyrus-dim/30 bg-obsidian-raised pl-10 pr-4 text-sm text-papyrus placeholder:text-papyrus-dim/50 focus-visible:border-gold-bright focus-visible:outline-none focus-visible:ring-0"
          aria-label="Search blog posts"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-papyrus-dim hover:text-papyrus"
            aria-label="Clear search"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}
      </div>

      {query.trim() && (
        <p className="mt-4 text-sm text-papyrus-dim">
          {filtered.length === 0
            ? `No posts found for "${query}"`
            : `${filtered.length} post${filtered.length === 1 ? "" : "s"} found`}
        </p>
      )}

      {/* ── Featured posts ── */}
      {featured.length > 0 && (
        <section className="mt-12">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-gold-bright">
            Featured
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {featured.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/60"
              >
                <p className="font-mono text-xs uppercase tracking-wider text-teal">
                  {post.category}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-papyrus group-hover:text-gold-bright">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-papyrus-dim">
                  {post.tagline}
                </p>
                <div className="mt-4 flex items-center gap-3 text-xs text-papyrus-dim">
                  <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                  <span aria-hidden="true">·</span>
                  <span>{post.readingMinutes} min read</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── All other posts ── */}
      {rest.length > 0 && (
        <section className="mt-12">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
            {featured.length > 0 ? "All Posts" : "Posts"}
          </h2>
          <div className="mt-6 divide-y divide-papyrus-dim/15">
            {rest.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group block py-6 transition-colors hover:bg-obsidian-raised"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs uppercase tracking-wider text-teal">
                      {post.category}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-papyrus group-hover:text-gold-bright">
                      {post.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-papyrus-dim">
                      {post.tagline}
                    </p>
                  </div>
                  <div className="hidden flex-col items-end text-right text-xs text-papyrus-dim sm:flex">
                    <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                    <span className="mt-1">{post.readingMinutes} min read</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-papyrus-dim/20 px-2.5 py-0.5 text-xs text-papyrus-dim"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Empty state ── */}
      {filtered.length === 0 && (
        <div className="mt-16 text-center">
          <p className="font-display text-lg text-papyrus-dim">
            No matching posts.
          </p>
          <button
            onClick={() => setQuery("")}
            className="mt-4 font-mono text-xs uppercase tracking-widest text-teal hover:text-gold-bright"
          >
            Clear search
          </button>
        </div>
      )}
    </>
  );
}
