import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Payment } from "@/lib/models/payment";
import { Types } from "mongoose";

async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return null;
  }
  return session;
}

/**
 * Owner-only endpoint to list all payments for a given service request.
 * Lists all payments for a given service request.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: serviceRequestId } = await params;

  if (!Types.ObjectId.isValid(serviceRequestId)) {
    return NextResponse.json({ error: "Invalid service request id." }, { status: 400 });
  }

  try {
    await connectToDatabase();

    const payments = await Payment.find({ serviceRequestId })
      .sort({ createdAt: -1 })
      .lean();

    const data = payments.map((p) => ({
      id: p._id.toString(),
      transactionId: p.transactionId,
      amount: p.amount,
      status: p.status,
      createdAt: p.createdAt?.toISOString(),
    }));

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching payments:", error);
    return NextResponse.json(
      { error: "Could not load payments." },
      { status: 500 },
    );
  }
}
