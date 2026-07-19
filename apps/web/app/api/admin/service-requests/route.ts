import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ServiceRequest } from "@/lib/models/service-request";
import { Types } from "mongoose";

async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return null;
  }
  return session;
}

/**
 * Owner-only endpoint to list all service requests. Hits MongoDB
 * directly — no more proxying through a separate API service.
 */
export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();

    const docs = await ServiceRequest.find()
      .sort({ createdAt: -1 })
      .lean();

    const data = docs.map((doc) => ({
      id: doc._id.toString(),
      serviceType: doc.serviceType,
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      details: doc.details,
      attachmentNote: doc.attachmentNote,
      status: doc.status,
      paymentRequired: doc.paymentRequired,
      paymentAmount: doc.paymentAmount,
      paymentStatus: doc.paymentStatus,
      createdAt: doc.createdAt?.toISOString(),
    }));

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching service requests:", error);
    return NextResponse.json(
      { error: "Could not load requests." },
      { status: 500 },
    );
  }
}

/**
 * Owner-only endpoint to update a service request's status and
 * payment-related fields. Hits MongoDB directly — no more proxying
 * through a separate API service.
 */
export async function PATCH(request: Request) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const {
    id: rawId,
    status: rawStatus,
    paymentRequired,
    paymentAmount,
    paymentStatus,
  } = body as Record<string, unknown>;
  const rawIdStr = typeof rawId === "string" ? rawId : "";
  const status = typeof rawStatus === "string" ? rawStatus : "";

  if (!rawIdStr || !Types.ObjectId.isValid(rawIdStr)) {
    return NextResponse.json({ error: "Invalid request id." }, { status: 400 });
  }

  if (!status) {
    return NextResponse.json({ error: "Missing status." }, { status: 400 });
  }

  const allowedStatuses = ["new", "in_review", "in_progress", "completed", "archived"];
  if (!allowedStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  // Build the update set — only include defined payment fields
  const updateSet: Record<string, unknown> = { status };
  if (typeof paymentRequired === "boolean") {
    updateSet.paymentRequired = paymentRequired;
  }
  if (typeof paymentAmount === "number") {
    updateSet.paymentAmount = paymentAmount;
  }
  if (typeof paymentStatus === "string") {
    updateSet.paymentStatus = paymentStatus;
  }

  try {
    await connectToDatabase();

    const updated = await ServiceRequest.findByIdAndUpdate(rawIdStr, {
      $set: updateSet,
    }).exec();

    if (!updated) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error updating service request:", error);
    return NextResponse.json(
      { error: "Could not update request." },
      { status: 500 },
    );
  }
}
