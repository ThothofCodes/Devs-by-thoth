import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Commodity } from "@/lib/models/commodity";
import { Types } from "mongoose";

async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return null;
  }
  return session;
}

/**
 * PATCH /api/admin/commodities/:id
 * Update a commodity (owner-only). Supports partial updates.
 */
export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid commodity id." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const body = await _request.json();

    // Slug is immutable — it's the unique identifier
    if ("slug" in body) {
      return NextResponse.json({ error: "Slug cannot be changed." }, { status: 400 });
    }

    // Only allow updating specific fields
    const allowedFields = ["title", "description", "category", "price", "currency", "externalUrl", "badge", "isActive"];
    const updates: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (field in body) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const commodity = await Commodity.findByIdAndUpdate(id, updates, { new: true }).lean();
    if (!commodity) {
      return NextResponse.json({ error: "Commodity not found." }, { status: 404 });
    }

    return NextResponse.json({
      id: commodity._id.toString(),
      slug: commodity.slug,
      title: commodity.title,
      isActive: commodity.isActive,
      message: "Product updated successfully.",
    });
  } catch (error) {
    console.error("Error updating commodity:", error);
    return NextResponse.json({ error: "Could not update product." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/commodities/:id
 * Delete a commodity (owner-only).
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid commodity id." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const commodity = await Commodity.findByIdAndDelete(id).lean();
    if (!commodity) {
      return NextResponse.json({ error: "Commodity not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted successfully." });
  } catch (error) {
    console.error("Error deleting commodity:", error);
    return NextResponse.json({ error: "Could not delete product." }, { status: 500 });
  }
}
