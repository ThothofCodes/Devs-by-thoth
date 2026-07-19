import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Service } from "@/lib/models/service";
import { Types } from "mongoose";

async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return null;
  }
  return session;
}

/**
 * PATCH /api/admin/services/:id
 * Update a service (owner-only). Supports partial updates.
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
    return NextResponse.json({ error: "Invalid service id." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const body = await _request.json();

    // Slug is immutable — it's the unique identifier
    if ("slug" in body) {
      return NextResponse.json({ error: "Slug cannot be changed." }, { status: 400 });
    }

    // Only allow updating specific fields
    const allowedFields = ["title", "description", "category", "price", "currency", "deliverables", "isActive"];
    const updates: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (field in body) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const service = await Service.findByIdAndUpdate(id, updates, { new: true }).lean();
    if (!service) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    return NextResponse.json({
      id: service._id.toString(),
      slug: service.slug,
      title: service.title,
      isActive: service.isActive,
      message: "Service updated successfully.",
    });
  } catch (error) {
    console.error("Error updating service:", error);
    return NextResponse.json({ error: "Could not update service." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/services/:id
 * Delete a service (owner-only).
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
    return NextResponse.json({ error: "Invalid service id." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const service = await Service.findByIdAndDelete(id).lean();
    if (!service) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Service deleted successfully." });
  } catch (error) {
    console.error("Error deleting service:", error);
    return NextResponse.json({ error: "Could not delete service." }, { status: 500 });
  }
}
