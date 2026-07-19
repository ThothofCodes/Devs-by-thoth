/**
 * Digital products catalog — starter kits, templates, and blueprint
 * libraries sold via external platforms (Gumroad / Lemon Squeezy).
 *
 * Hardcoded data, not a DB model — there's no admin-editing need for
 * a handful of products. Each product links out to the real listing
 * on the external checkout platform.
 */

export type ProductItem = {
  slug: string;
  title: string;
  description: string;
  price: number;
  currency: "KES" | "USD";
  externalUrl: string;
  badge?: string;
};

export const PRODUCT_CATEGORIES: {
  slug: string;
  title: string;
  description: string;
  products: ProductItem[];
}[] = [
  {
    slug: "starter-kits",
    title: "Starter Kits",
    description:
      "Production-ready scaffolds so you skip the blank-canvas problem and start building on day one.",
    products: [
      {
        slug: "turborepo-starter",
        title: "Turborepo Full-Stack Starter",
        description:
          "Monorepo scaffold with Next.js, TypeScript, ESLint, Tailwind, and a sensible folder layout — the same stack Devs by Thoth ships with, pre-wired.",
        price: 29,
        currency: "USD",
        externalUrl: "https://gumroad.com/l/turborepo-starter",
        badge: "Most Popular",
      },
    ],
  },
  {
    slug: "blueprints",
    title: "Blueprint Library",
    description:
      "Reusable architecture docs and reference implementations for common full-stack patterns.",
    products: [
      {
        slug: "payment-integration-blueprint",
        title: "M-Pesa + Paystack Integration Blueprint",
        description:
          "Step-by-step reference implementation for accepting payments in Kenya (M-Pesa) and internationally (Paystack) from a single Next.js app — including STK push, webhooks, and reconciliation.",
        price: 19,
        currency: "USD",
        externalUrl: "https://gumroad.com/l/payment-blueprint",
      },
      {
        slug: "saas-auth-blueprint",
        title: "Multi-Tenant Auth Blueprint",
        description:
          "JWT session management with role-based access, rate limiting, and admin dashboard — the pattern behind Devs by Thoth's own admin panel.",
        price: 15,
        currency: "USD",
        externalUrl: "https://gumroad.com/l/saas-auth-blueprint",
      },
      {
        slug: "ai-integration-blueprint",
        title: "AI Integration Blueprint",
        description:
          "Patterns for wiring AI features into a full-stack app — streaming responses, prompt management, and the agent-directed workflow that built this site.",
        price: 25,
        currency: "USD",
        externalUrl: "https://gumroad.com/l/ai-blueprint",
      },
    ],
  },
];

export const ALL_PRODUCTS: ProductItem[] = PRODUCT_CATEGORIES.flatMap(
  (cat) => cat.products,
);

export function getProductBySlug(slug: string | undefined) {
  return ALL_PRODUCTS.find((p) => p.slug === slug);
}
