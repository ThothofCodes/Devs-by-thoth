import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SERVICE_CATEGORIES } from "@/lib/services-catalog";
import { SERVICE_PACKAGES } from "@/lib/service-packages";
import { CreditCard } from "lucide-react";

export const metadata = {
  title: "Services — Devs by Thoth",
  description:
    "Registration paperwork and graphic design services, handled for you.",
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-20">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
        Beyond the code
      </p>
      <h1 className="mt-3 font-display text-3xl font-black text-papyrus md:text-4xl">
        Services
      </h1>
      <p className="mt-4 max-w-2xl text-papyrus-dim">
        A separate desk from the software work under{" "}
        <Link href="/work" className="stroke-underline text-papyrus">
          Work
        </Link>
        . Design services have fixed pricing and instant checkout.
        Registration paperwork routes to a quote — genuinely variable
        costs can&apos;t be forced into fixed pricing.
      </p>

      <div className="mt-16 space-y-16">
        {SERVICE_CATEGORIES.map((category) => (
          <section key={category.slug} id={category.slug} className="scroll-mt-24">
            <h2 className="font-display text-xl font-bold text-papyrus md:text-2xl">
              {category.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-papyrus-dim">
              {category.description}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {category.services.map((service) => {
                // Check if this service has a fixed-price package
                const pkg = SERVICE_PACKAGES.find(
                  (p) => p.serviceType === service.slug,
                );
                const isDesign = category.slug === "design";

                return (
                  <div
                    key={service.slug}
                    className="flex flex-col justify-between rounded-lg border border-papyrus-dim/20 p-6 transition-colors hover:border-gold-bright/40"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-papyrus">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm text-papyrus-dim">
                        {service.description}
                      </p>

                      {pkg && (
                        <div className="mt-3 flex items-center gap-2">
                          <CreditCard className="h-3.5 w-3.5 text-gold-bright" />
                          <span className="font-display text-lg font-bold text-gold-bright">
                            {pkg.currency === "KES" ? "KES" : "$"}
                            {pkg.price.toLocaleString()}
                          </span>
                          <span className="text-xs text-papyrus-dim">
                            — instant checkout
                          </span>
                        </div>
                      )}

                      {!isDesign && (
                        <p className="mt-2 text-xs text-papyrus-dim italic">
                          Quote-based — costs vary by case
                        </p>
                      )}
                    </div>

                    <Button asChild size="sm" className="mt-6 self-start">
                      {pkg ? (
                        <Link href={`/services/request?service=${service.slug}`}>
                          Buy Now
                        </Link>
                      ) : (
                        <Link href={`/services/request?service=${service.slug}`}>
                          Request a Quote
                        </Link>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
