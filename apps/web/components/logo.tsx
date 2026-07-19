import Image from "next/image";
import Link from "next/link";

/**
 * The clickable "go home" brand mark used in the site header.
 *
 * Uses /public/logo-mark.png — a square crop of just the glyph from the
 * supplied brand asset (apps/web/public/logo-full.png has the full
 * lockup with "DEVS BY THOTH" beneath it, which reads fine large but
 * turns to mush at nav-bar size). The wordmark next to it is live text
 * in the site's own Orbitron font rather than baked into the image, so
 * it stays crisp at any zoom level and themes correctly.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Devs by Thoth — go to homepage"
      className={`group flex items-center gap-3 ${className ?? ""}`}
    >
      <Image
        src="/logo-mark.png"
        alt=""
        width={40}
        height={40}
        priority
        className="h-10 w-10 rounded-full transition-transform duration-300 group-hover:scale-105"
      />
      <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-teal-bright">
        Devs <span className="text-papyrus-dim">by</span> Thoth
      </span>
    </Link>
  );
}
