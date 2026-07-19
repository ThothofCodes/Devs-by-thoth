import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Commodity } from "@/lib/models/commodity";

async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return null;
  }
  return session;
}

/**
 * GET /api/admin/commodities
 * List all commodities (owner-only).
 */
export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const commodities = await Commodity.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(
      commodities.map((c) => ({
        id: c._id.toString(),
        slug: c.slug,
        title: c.title,
        description: c.description,
        category: c.category,
        price: c.price,
        currency: c.currency,
        externalUrl: c.externalUrl,
        badge: c.badge,
        isActive: c.isActive,
        createdAt: c.createdAt?.toISOString(),
      })),
    );
  } catch (error) {
    console.error("Error fetching commodities:", error);
    return NextResponse.json({ error: "Could not load commodities." }, { status: 500 });
  }
}

/**
 * POST /api/admin/commodities
 * Create a new commodity (owner-only).
 */
export async function POST(request: Request) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const body = await request.json();

    const { slug, title, description, category, price, currency, externalUrl, badge } = body;

    if (!slug || !title || !description || !category || price === undefined || !externalUrl) {
      return NextResponse.json(
        { error: "slug, title, description, category, price, and externalUrl are required." },
        { status: 400 },
      );
    }

    // Check for duplicate slug
    const existing = await Commodity.findOne({ slug });
    if (existing) {
      return NextResponse.json({ error: "A commodity with this slug already exists." }, { status: 409 });
    }

    const commodity = await Commodity.create({
      slug,
      title,
      description,
      category,
      price,
      currency: currency || "USD",
      externalUrl,
      badge: badge || undefined,
      isActive: true,
    });

    return NextResponse.json({
      id: commodity._id.toString(),
      slug: commodity.slug,
      title: commodity.title,
      message: "Commodity created successfully.",
    }, { status: 201 });
  } catch (error) {
    console.error("Error creating commodity:", error);
    return NextResponse.json({ error: "Could not create commodity." }, { status: 500 });
  }
}
