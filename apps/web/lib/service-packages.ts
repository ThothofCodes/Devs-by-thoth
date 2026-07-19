/**
 * Fixed-tier design service packages — the graphic design half of the
 * catalog gets instant checkout instead of always routing through a quote.
 *
 * Registration/paperwork stays quote-based (genuinely variable cost,
 * don't force those into fixed pricing).
 *
 * Hardcoded data, not a DB model — same pattern as services-catalog.ts.
 */

export type ServicePackage = {
  slug: string;
  title: string;
  category: "design";
  price: number;
  currency: "KES" | "USD";
  description: string;
  deliverables: string[];
  serviceType: string; // maps to the service-request serviceType
};

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    slug: "logo-design",
    title: "Logo Design",
    category: "design",
    price: 5000,
    currency: "KES",
    description:
      "A mark and wordmark you'll actually want to put on things. Includes 3 concepts, 2 revision rounds, and final files in SVG, PNG, and PDF.",
    deliverables: [
      "3 logo concepts",
      "2 revision rounds",
      "Final SVG, PNG, and PDF files",
      "Brand color palette",
      "Usage guidelines",
    ],
    serviceType: "logo-design",
  },
  {
    slug: "poster-design",
    title: "Poster Design",
    category: "design",
    price: 3000,
    currency: "KES",
    description:
      "Print-ready posters for launches, events, or promotions. Sized for A3/A2 with bleed marks.",
    deliverables: [
      "Print-ready A3/A2 poster",
      "Bleed marks and crop marks",
      "PDF and high-res PNG",
      "1 revision round",
    ],
    serviceType: "poster-design",
  },
  {
    slug: "banner-design",
    title: "Banner Design",
    category: "design",
    price: 2500,
    currency: "KES",
    description:
      "Storefront, event, or web banners sized for where they'll live.",
    deliverables: [
      "Custom-sized banner",
      "Web and print versions",
      "SVG and PNG files",
      "1 revision round",
    ],
    serviceType: "banner-design",
  },
  {
    slug: "business-card-design",
    title: "Business Cards & Stationery",
    category: "design",
    price: 4000,
    currency: "KES",
    description:
      "Cards, letterheads, and the small print pieces that add up.",
    deliverables: [
      "Business card front and back",
      "Letterhead template",
      "Print-ready PDF with bleed",
      "1 revision round",
    ],
    serviceType: "business-card-design",
  },
  {
    slug: "social-media-kit",
    title: "Social Media Kit",
    category: "design",
    price: 6000,
    currency: "KES",
    description:
      "Profile art, post templates, and highlight covers as a matched set.",
    deliverables: [
      "Profile and cover images (all platforms)",
      "5 post templates",
      "Highlight covers (set of 6)",
      "Brand color palette",
      "1 revision round",
    ],
    serviceType: "social-media-kit",
  },
];

export function getPackageBySlug(slug: string | undefined) {
  return SERVICE_PACKAGES.find((p) => p.slug === slug);
}

export function getPackageByServiceType(serviceType: string) {
  return SERVICE_PACKAGES.find((p) => p.serviceType === serviceType);
}
