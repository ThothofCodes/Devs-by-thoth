import Link from "next/link";

/**
 * Placeholder — the real case-study grid is Hall of Records
 * (.qoder/specs/02-hall-of-records.md), which needs the CaseStudy
 * MongoDB model this pass didn't touch. This exists only so the nav
 * link in the header isn't dead.
 */
export const metadata = { title: "Work — Devs by Thoth" };

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">Work</p>
      <h1 className="mt-3 font-display text-3xl font-black text-papyrus">
        Case studies are coming.
      </h1>
      <p className="mt-4 max-w-xl text-papyrus-dim">
        This page goes live with Hall of Records, the next Quest in the
        roadmap. In the meantime —
      </p>
      <Link href="/services" className="stroke-underline mt-2 inline-block text-papyrus">
        see the services desk instead
      </Link>
    </div>
  );
}
