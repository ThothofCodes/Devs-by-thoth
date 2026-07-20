import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blog";

/* ─── Static generation ─── */
export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  return params.then(({ slug }) => {
    const post = getBlogPostBySlug(slug);
    if (!post) return { title: "Post Not Found — Devs by Thoth" };
    return {
      title: `${post.title} — Devs by Thoth`,
      description: post.tagline,
    };
  });
}

/* ─── Inline markdown-ish renderer ─── */

function BlogBody({ body }: { body: string }) {
  const lines = body.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line === undefined) break;

    /* blank line → paragraph break */
    if (line.trim() === "") {
      i++;
      continue;
    }

    /* fenced code block */
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i++; // skip opening fence
      while (i < lines.length) {
        const codeLine = lines[i];
        if (codeLine === undefined || codeLine.trim().startsWith("```")) break;
        codeLines.push(codeLine);
        i++;
      }
      if (i < lines.length) i++; // skip closing fence
      elements.push(
        <pre
          key={key++}
          className="my-6 overflow-x-auto rounded-lg border border-papyrus-dim/15 bg-obsidian-raised p-4 text-sm leading-relaxed text-papyrus-dim"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    /* ## heading */
    if (line.startsWith("## ")) {
      elements.push(
        <h2
          key={key++}
          className="mt-10 mb-4 font-display text-xl font-bold text-papyrus"
        >
          {line.slice(3)}
        </h2>,
      );
      i++;
      continue;
    }

    /* ### heading */
    if (line.startsWith("### ")) {
      elements.push(
        <h3
          key={key++}
          className="mt-8 mb-3 font-display text-lg font-bold text-papyrus"
        >
          {line.slice(4)}
        </h3>,
      );
      i++;
      continue;
    }

    /* bullet list — collect consecutive bullet lines and wrap in <ul> */
    if (line.startsWith("- ")) {
      const items: React.ReactNode[] = [];
      while (i < lines.length) {
        const bulletLine = lines[i];
        if (bulletLine === undefined || !bulletLine.startsWith("- ")) break;
        items.push(
          <li key={key++} className="text-papyrus-dim">
            <InlineMarkdown text={bulletLine.slice(2)} />
          </li>,
        );
        i++;
      }
      elements.push(
        <ul key={key++} className="my-4 ml-6 list-disc space-y-1">
          {items}
        </ul>,
      );
      continue;
    }

    /* regular paragraph — collect consecutive non-blank, non-special lines */
    const paraLines: string[] = [];
    while (i < lines.length) {
      const paraLine = lines[i];
      if (
        paraLine === undefined ||
        paraLine.trim() === "" ||
        paraLine.startsWith("## ") ||
        paraLine.startsWith("### ") ||
        paraLine.startsWith("```") ||
        paraLine.startsWith("- ")
      ) {
        break;
      }
      paraLines.push(paraLine);
      i++;
    }
    elements.push(
      <p
        key={key++}
        className="my-4 leading-relaxed text-papyrus-dim"
      >
        <InlineMarkdown text={paraLines.join(" ")} />
      </p>,
    );
  }

  return <>{elements}</>;
}

/* ─── Inline markdown: bold, inline code ─── */

function InlineMarkdown({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  // Split on **bold**, `code`, or *italic*
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**")) {
      parts.push(
        <strong key={parts.length} className="font-bold text-papyrus">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("`")) {
      parts.push(
        <code
          key={parts.length}
          className="rounded bg-obsidian-raised px-1.5 py-0.5 text-sm text-teal"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("_")) {
      parts.push(<em key={parts.length}>{token.slice(1, -1)}</em>);
    } else {
      parts.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
}

/* ─── Page component ─── */

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-6 py-24">
      <Link
        href="/blog"
        className="font-mono text-xs uppercase tracking-widest text-teal hover:text-gold-bright"
      >
        ← All posts
      </Link>

      <p className="mt-8 font-mono text-xs uppercase tracking-wider text-teal">
        {post.category}
      </p>

      <h1 className="mt-2 font-display text-3xl font-black text-papyrus md:text-4xl">
        {post.title}
      </h1>

      <p className="mt-4 max-w-xl text-lg text-papyrus-dim">{post.tagline}</p>

      <div className="mt-6 flex items-center gap-3 text-xs text-papyrus-dim">
        <time dateTime={post.publishedAt}>{post.publishedAt}</time>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes} min read</span>
      </div>

      {/* Signature stroke divider */}
      <svg
        viewBox="0 0 320 32"
        className="my-10 h-6 w-56 text-gold-bright"
        aria-hidden="true"
      >
        <path
          d="M4 24 C 60 4, 140 4, 170 18 S 280 30, 316 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength="1"
          className="scribe-stroke"
        />
      </svg>

      <div>
        <BlogBody body={post.body} />
      </div>

      {/* Tags */}
      <div className="mt-12 flex flex-wrap gap-2 border-t border-papyrus-dim/15 pt-6">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-papyrus-dim/20 px-2.5 py-0.5 text-xs text-papyrus-dim"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Back link */}
      <Link
        href="/blog"
        className="mt-8 inline-block font-mono text-xs uppercase tracking-widest text-teal hover:text-gold-bright"
      >
        ← Back to all posts
      </Link>
    </article>
  );
}
