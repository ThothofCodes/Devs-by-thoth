/**
 * Placeholder — the real blog is part of Final Inscription
 * (.qoder/specs/04-final-inscription.md), which needs the BlogPost
 * model and the Blog manager from Keeper of the Archive first. This
 * exists only so the nav link in the header isn't dead.
 */
export const metadata = { title: "Blog — Devs by Thoth" };

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-24">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">Blog</p>
      <h1 className="mt-3 font-display text-3xl font-black text-papyrus">
        Nothing published yet.
      </h1>
      <p className="mt-4 max-w-xl text-papyrus-dim">
        First post is slated to be about building this site with a
        spec-driven agent — see Section I and X of the blueprint.
      </p>
    </div>
  );
}
