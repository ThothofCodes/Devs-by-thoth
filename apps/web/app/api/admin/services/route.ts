import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Service } from "@/lib/models/service";

async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return null;
  }
  return session;
}

/**
 * GET /api/admin/services
 * List all services (owner-only).
 */
export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const services = await Service.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(
      services.map((s) => ({
        id: s._id.toString(),
        slug: s.slug,
        title: s.title,
        description: s.description,
        category: s.category,
        price: s.price,
        currency: s.currency,
        deliverables: s.deliverables,
        isActive: s.isActive,
        createdAt: s.createdAt?.toISOString(),
      })),
    );
  } catch (error) {
    console.error("Error fetching services:", error);
    return NextResponse.json({ error: "Could not load services." }, { status: 500 });
  }
}

/**
 * POST /api/admin/services
 * Create a new service (owner-only).
 */
export async function POST(request: Request) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const body = await request.json();

    const { slug, title, description, category, price, currency, deliverables } = body;

    if (!slug || !title || !description || !category) {
      return NextResponse.json(
        { error: "slug, title, description, and category are required." },
        { status: 400 },
      );
    }

    // Check for duplicate slug
    const existing = await Service.findOne({ slug });
    if (existing) {
      return NextResponse.json({ error: "A service with this slug already exists." }, { status: 409 });
    }

    const service = await Service.create({
      slug,
      title,
      description,
      category,
      price: price || undefined,
      currency: currency || undefined,
      deliverables: deliverables || [],
      isActive: true,
    });

    return NextResponse.json({
      id: service._id.toString(),
      slug: service.slug,
      title: service.title,
      message: "Service created successfully.",
    }, { status: 201 });
  } catch (error) {
    console.error("Error creating service:", error);
    return NextResponse.json({ error: "Could not create service." }, { status: 500 });
  }
}
