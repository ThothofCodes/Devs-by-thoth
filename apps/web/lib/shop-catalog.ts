/**
 * Merges the hardcoded products catalog with admin-added commodities
 * from MongoDB. Hardcoded products come first; admin-added products
 * fill in additional categories or extend existing ones.
 *
 * Products with duplicate slugs are skipped (hardcoded takes precedence).
 */

import { connectToDatabase } from "@/lib/db";
import { Commodity } from "@/lib/models/commodity";
import { PRODUCT_CATEGORIES, type ProductItem } from "@/lib/products-catalog";

type CategoryData = {
  slug: string;
  title: string;
  description: string;
  products: ProductItem[];
};

// Category metadata for admin-added categories not in the hardcoded catalog
const CATEGORY_META: Record<string, { title: string; description: string }> = {
  templates: {
    title: "Templates",
    description: "Ready-to-use templates and boilerplates for common project types.",
  },
};

export async function getMergedShopCatalog(): Promise<CategoryData[]> {
  // Start with a deep copy of the hardcoded categories
  const merged: CategoryData[] = PRODUCT_CATEGORIES.map((cat) => ({
    ...cat,
    products: [...cat.products],
  }));

  try {
    await connectToDatabase();
    const dbProducts = await Commodity.find({ isActive: true }).lean();

    // Collect all hardcoded slugs for deduplication
    const hardcodedSlugs = new Set(merged.flatMap((cat) => cat.products.map((p) => p.slug)));

    for (const item of dbProducts) {
      // Skip if a hardcoded product with the same slug exists
      if (hardcodedSlugs.has(item.slug)) continue;

      const product: ProductItem = {
        slug: item.slug,
        title: item.title,
        description: item.description,
        price: item.price,
        currency: item.currency,
        externalUrl: item.externalUrl,
        badge: item.badge,
      };

      // Find existing category or create a new one
      let category = merged.find((c) => c.slug === item.category);
      if (!category) {
        const meta = CATEGORY_META[item.category] ?? {
          title: item.category
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
          description: "",
        };
        category = {
          slug: item.category,
          title: meta.title,
          description: meta.description,
          products: [],
        };
        merged.push(category);
      }

      category.products.push(product);
    }
  } catch (error) {
    // If MongoDB is unavailable, fall back to hardcoded catalog only.
    // This ensures the shop page still renders without a DB connection.
    console.error("Failed to fetch commodities from DB, using hardcoded catalog:", error);
  }

  // Remove empty categories (all products were duplicates)
  return merged.filter((cat) => cat.products.length > 0);
}
