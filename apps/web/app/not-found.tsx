import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start px-6 py-32">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">404</p>
      <h1 className="mt-3 font-display text-3xl font-black text-papyrus md:text-4xl">
        This scroll doesn&rsquo;t exist.
      </h1>
      <p className="mt-4 text-papyrus-dim">
        Whatever you were looking for isn&rsquo;t at this address —
        misfiled, or never inscribed in the first place.
      </p>
      <Button asChild className="mt-8">
        <Link href="/">Back to the archive</Link>
      </Button>
    </div>
  );
}
