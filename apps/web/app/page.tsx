import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SERVICE_CATEGORIES } from "@/lib/services-catalog";

export default function HomePage() {
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="mx-auto flex max-w-5xl flex-col items-start px-6 pb-24 pt-20 md:pt-28">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
          The No. 1 Dev-stop in the 254
        </p>

        <h1 className="mt-6 max-w-3xl font-display text-4xl font-black leading-[1.05] text-papyrus md:text-6xl">
          Thoth Of Codes writes the future in code.
        </h1>

        {/* Signature moment: a reed-pen stroke drawing itself once on load —
            Thoth's own instrument. pathLength="1" normalizes the path so the
            CSS dasharray/dashoffset animation in globals.css always spans
            exactly the full stroke, regardless of the curve's real length. */}
        <svg
          viewBox="0 0 320 32"
          className="mt-6 h-6 w-56 text-gold-bright"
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

        <p className="mt-6 max-w-xl text-balance text-lg text-papyrus-dim">
          Full-stack systems and AI features — case studies, not claims.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Button asChild>
            <Link href="#contact">Hire the Sage</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/work">View the work</Link>
          </Button>
        </div>
      </section>

      {/* ---------- Services teaser ---------- */}
      <section className="border-t border-papyrus-dim/15 bg-obsidian-raised">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
            Beyond the code
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold text-papyrus md:text-3xl">
            Services &amp; paperwork, handled
          </h2>
          <p className="mt-3 max-w-xl text-papyrus-dim">
            A separate desk from the dev work above — registration
            paperwork and design jobs you can hand off instead of doing
            yourself.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {SERVICE_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/services#${category.slug}`}
                className="stroke-underline group rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/60"
              >
                <h3 className="font-display text-lg font-bold text-papyrus">
                  {category.title}
                </h3>
                <p className="mt-2 text-sm text-papyrus-dim">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>

          <Button asChild className="mt-10" variant="ghost">
            <Link href="/services">See all services</Link>
          </Button>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section id="contact" className="mx-auto max-w-5xl px-6 py-20">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
          Hire the Sage
        </p>
        <h2 className="mt-3 font-display text-2xl font-bold text-papyrus md:text-3xl">
          Have a project in mind?
        </h2>
        <p className="mt-3 max-w-xl text-papyrus-dim">
          Email directly and I&rsquo;ll reply within a day or two.
        </p>
        <Button asChild className="mt-6">
          {/* Placeholder address — swap for the real inbox before launch. */}
          <a href="mailto:codeofthoth@outlook.com">codeofthoth@outlook.com</a>
        </Button>
      </section>
    </>
  );
}
