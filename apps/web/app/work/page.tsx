import Link from "next/link";
import {
  CASE_STUDIES,
  CASE_STUDY_STATS,
  FEATURED_CASE_STUDIES,
  type CaseStudyStatus,
} from "@/lib/case-studies";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Work — Devs by Thoth",
  description:
    "Production systems, delivered projects, and active blueprints — the work catalog of Thoth Of Codes.",
};

/* ─── Status config ──────────────────────────────────────────────── */

const STATUS_META: Record<
  CaseStudyStatus,
  { label: string; color: string; dot: string }
> = {
  production: {
    label: "Production",
    color: "text-teal-bright",
    dot: "bg-teal-bright",
  },
  delivered: {
    label: "Delivered",
    color: "text-gold",
    dot: "bg-gold",
  },
  "active-dev": {
    label: "Active Dev",
    color: "text-gold-bright",
    dot: "bg-gold-bright",
  },
  blueprint: {
    label: "Blueprint",
    color: "text-papyrus-dim",
    dot: "bg-papyrus-dim",
  },
};


/* ─── Page ──────────────────────────────────────────────────────── */

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-20">
      {/* ── Hero ─────────────────────────────────────────── */}
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
        Hall of Records
      </p>
      <h1 className="mt-3 font-display text-3xl font-black text-papyrus md:text-4xl">
        Work
      </h1>
      <p className="mt-4 max-w-2xl text-papyrus-dim">
        Every system, platform, and blueprint that shipped — with the real
        numbers: test counts, vulnerability findings, and architectural
        decisions documented.
      </p>

      {/* ── Stats bar ────────────────────────────────────── */}
      <div className="mt-10 flex flex-wrap gap-8 border-t border-papyrus-dim/15 pt-8">
        <StatBlock
          value={String(CASE_STUDY_STATS.total)}
          label="Projects"
        />
        <StatBlock
          value={String(CASE_STUDY_STATS.testsShipped)}
          label="Tests shipped"
        />
        <StatBlock
          value={String(CASE_STUDY_STATS.production)}
          label="In production"
        />
        <StatBlock
          value={String(CASE_STUDY_STATS.delivered)}
          label="Delivered"
        />
        <StatBlock
          value={String(CASE_STUDY_STATS.activeDev)}
          label="Active dev"
        />
        <StatBlock
          value={String(CASE_STUDY_STATS.blueprint)}
          label="Blueprints"
        />
      </div>

      {/* ── Featured ─────────────────────────────────────── */}
      {FEATURED_CASE_STUDIES.length > 0 && (
        <section className="mt-20">
          <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-gold">
            Featured
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {FEATURED_CASE_STUDIES.map((cs) => (
              <FeaturedCard key={cs.slug} cs={cs} />
            ))}
          </div>
        </section>
      )}

      {/* ── Full catalog ─────────────────────────────────── */}
      <section className="mt-20">
        <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-gold">
          Full catalog
        </h2>

        {/* Status legend */}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {Object.entries(STATUS_META).map(([key, meta]) => (
            <span
              key={key}
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-papyrus-dim"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
              {meta.label}
            </span>
          ))}
        </div>

        {/* Case study list */}
        <div className="mt-8 space-y-4">
          {CASE_STUDIES.map((cs) => (
            <CaseStudyRow key={cs.slug} cs={cs} />
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="mt-24 border-t border-papyrus-dim/15 pt-12">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
          Ready to build?
        </p>
        <h2 className="mt-3 font-display text-2xl font-black text-papyrus">
          Start your project
        </h2>
        <p className="mt-3 max-w-xl text-papyrus-dim">
          From platform builds to security-hardened systems — every project
          above started with a conversation.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Button asChild>
            <Link href="/hire">Hire the Sage</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/services">Services desk</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

/* ─── Sub-components ──────────────────────────────────────────── */

function StatBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-w-[80px]">
      <span className="font-display text-2xl font-black text-gold-bright">
        {value}
      </span>
      <p className="mt-1 font-mono text-xs uppercase tracking-wider text-papyrus-dim">
        {label}
      </p>
    </div>
  );
}

function FeaturedCard({ cs }: { cs: (typeof CASE_STUDIES)[number] }) {
  const meta = STATUS_META[cs.status];
  return (
    <div className="group relative overflow-hidden rounded-lg border border-papyrus-dim/20 bg-obsidian-raised p-6 transition-colors hover:border-gold-bright/40">
      {/* Status badge */}
      <div className="mb-4 flex items-center justify-between">
        <span className={`inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider ${meta.color}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
          {cs.statusLabel}
        </span>
        <span className="font-mono text-xs text-papyrus-dim">{cs.year}</span>
      </div>

      {/* Title & tagline */}
      <h3 className="font-display text-xl font-bold text-papyrus group-hover:text-gold-bright transition-colors">
        {cs.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-papyrus-dim">
        {cs.tagline}
      </p>

      {/* Metrics */}
      <div className="mt-5 flex flex-wrap gap-4">
        {cs.metrics.map((m) => (
          <div key={m.label} className="text-center">
            <span className="block font-display text-lg font-black text-gold-bright">
              {m.value}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-papyrus-dim">
              {m.label}
            </span>
          </div>
        ))}
      </div>

      {/* Highlights */}
      {cs.highlights && cs.highlights.length > 0 && (
        <div className="mt-5 border-t border-papyrus-dim/15 pt-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-carnelian mb-2">
            Key findings
          </p>
          <ul className="space-y-1.5">
            {cs.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2 text-xs text-papyrus-dim"
              >
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-carnelian" />
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tags */}
      <div className="mt-5 flex flex-wrap gap-1.5">
        {cs.tags.slice(0, 6).map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-papyrus-dim/15 bg-obsidian/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-papyrus-dim"
          >
            {tag}
          </span>
        ))}
        {cs.tags.length > 6 && (
          <span className="rounded-md border border-papyrus-dim/15 bg-obsidian/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-papyrus-dim">
            +{cs.tags.length - 6}
          </span>
        )}
      </div>
    </div>
  );
}

function CaseStudyRow({ cs }: { cs: (typeof CASE_STUDIES)[number] }) {
  const meta = STATUS_META[cs.status];
  return (
    <div className="group rounded-lg border border-papyrus-dim/20 bg-obsidian-raised/50 p-5 transition-colors hover:border-gold-bright/30 hover:bg-obsidian-raised">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        {/* Left: title + tagline */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`} />
            <h3 className="font-display text-base font-bold text-papyrus group-hover:text-gold-bright transition-colors truncate">
              {cs.title}
            </h3>
            <span className="shrink-0 rounded-full border border-papyrus-dim/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-papyrus-dim">
              {cs.category}
            </span>
          </div>
          <p className="mt-2 ml-[18px] text-sm leading-relaxed text-papyrus-dim line-clamp-2">
            {cs.tagline}
          </p>
        </div>

        {/* Right: status + year + compact metrics */}
        <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-1">
          <span className={`font-mono text-xs uppercase tracking-wider ${meta.color}`}>
            {cs.statusLabel}
          </span>
          <span className="font-mono text-xs text-papyrus-dim">{cs.year}</span>
          <div className="flex gap-3">
            {cs.metrics.slice(0, 3).map((m) => (
              <span
                key={m.label}
                className="font-mono text-xs text-papyrus-dim"
              >
                {m.value}{" "}
                <span className="text-papyrus-dim/60">{m.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tags (compact) */}
      <div className="mt-3 ml-[18px] flex flex-wrap gap-1.5">
        {cs.tags.slice(0, 8).map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-papyrus-dim/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-papyrus-dim/70"
          >
            {tag}
          </span>
        ))}
        {cs.tags.length > 8 && (
          <span className="rounded-md border border-papyrus-dim/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-papyrus-dim/70">
            +{cs.tags.length - 8}
          </span>
        )}
      </div>
    </div>
  );
}
