import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://devsbythoth.com";

/**
 * Static routes only for now. /work and /blog are placeholders until
 * Hall of Records and Final Inscription land real content — once those
 * exist this should generate entries per case study / post instead of
 * just listing the index route. /admin is intentionally absent, same
 * as in robots.ts.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/work", "/services", "/services/request", "/blog"];

  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
  }));
}
