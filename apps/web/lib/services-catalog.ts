/**
 * Service catalog for the "beyond the code" side of the business —
 * registration paperwork and design work, distinct from the dev-project
 * case studies under /work. See .qoder/specs/02-the-petitioners-desk.md.
 *
 * Every `slug` here must exactly match a value in SERVICE_TYPES_FRONTEND in
 * apps/web/lib/schemas/service-request.ts. Update both files when adding
 * or removing a service option.
 *
 * No prices are listed. None were given, and a services business like
 * this one has real, case-by-case variable costs — invented numbers
 * would be actively misleading on a site people are meant to trust with
 * their paperwork. Every service routes to a "request a quote" flow
 * instead.
 */

export type ServiceItem = {
  slug: string;
  title: string;
  description: string;
};

export type ServiceCategory = {
  slug: string;
  title: string;
  description: string;
  services: ServiceItem[];
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    slug: "registration",
    title: "Registration & Documents",
    description:
      "Government paperwork, handled for you instead of by you.",
    services: [
      {
        slug: "business-registration",
        title: "Business Registration",
        description:
          "Sole proprietorship, partnership, or limited company registration, start to finish.",
      },
      {
        slug: "birth-certificate",
        title: "Birth Certificate Application",
        description:
          "Application and follow-up for a new or replacement birth certificate.",
      },
    ],
  },
  {
    slug: "design",
    title: "Graphic Design",
    description:
      "Logos, print, and social assets for a business that needs to look the part.",
    services: [
      {
        slug: "logo-design",
        title: "Logo Design",
        description: "A mark and wordmark you'll actually want to put on things.",
      },
      {
        slug: "poster-design",
        title: "Poster Design",
        description: "Print-ready posters for launches, events, or promotions.",
      },
      {
        slug: "banner-design",
        title: "Banner Design",
        description: "Storefront, event, or web banners sized for where they'll live.",
      },
      {
        slug: "business-card-design",
        title: "Business Cards & Stationery",
        description: "Cards, letterheads, and the small print pieces that add up.",
      },
      {
        slug: "social-media-kit",
        title: "Social Media Kit",
        description: "Profile art, post templates, and highlight covers as a matched set.",
      },
    ],
  },
];

export const ALL_SERVICES: ServiceItem[] = SERVICE_CATEGORIES.flatMap(
  (category) => category.services,
);

export function getServiceBySlug(slug: string | undefined) {
  return ALL_SERVICES.find((service) => service.slug === slug);
}
