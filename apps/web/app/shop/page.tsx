import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import { getMergedShopCatalog } from "@/lib/shop-catalog";

export const metadata = {
  title: "Shop — Devs by Thoth",
  description:
    "Starter kits, templates, and blueprint libraries — production-ready scaffolds and reference implementations.",
};

export default async function ShopPage() {
  const categories = await getMergedShopCatalog();

  return (
    <div className="mx-auto max-w-5xl px-6 py-20">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
        Digital products
      </p>
      <h1 className="mt-3 font-display text-3xl font-black text-papyrus md:text-4xl">
        Shop
      </h1>
      <p className="mt-4 max-w-2xl text-papyrus-dim">
        Starter kits, templates, and blueprint libraries — the same
        patterns and scaffolds that power Devs by Thoth, available for
        you to build on. Checkout is handled by{" "}
        <span className="text-papyrus">Gumroad</span>; we don&apos;t
        process payments here.
      </p>

      <div className="mt-16 space-y-16">
        {categories.map((category) => (
          <section key={category.slug} id={category.slug} className="scroll-mt-24">
            <h2 className="font-display text-xl font-bold text-papyrus md:text-2xl">
              {category.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-papyrus-dim">
              {category.description}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {category.products.map((product) => (
                <div
                  key={product.slug}
                  className="flex flex-col justify-between rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/40"
                >
                  <div>
                    {product.badge && (
                      <span className="mb-2 inline-block rounded-full bg-gold/20 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-gold-bright">
                        {product.badge}
                      </span>
                    )}
                    <h3 className="font-display text-base font-bold text-papyrus">
                      {product.title}
                    </h3>
                    <p className="mt-2 text-sm text-papyrus-dim">
                      {product.description}
                    </p>
                    <p className="mt-3 font-display text-lg font-bold text-gold-bright">
                      {product.currency === "KES" ? "KES" : "$"}
                      {product.price}
                    </p>
                  </div>
                  <Button asChild size="sm" className="mt-6 self-start">
                    <a
                      href={product.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Buy on Gumroad
                      <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
