import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Payment } from "@/lib/models/payment";
import { ServiceRequest } from "@/lib/models/service-request";

async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return null;
  }
  return session;
}

/**
 * Owner-only endpoint to list all M-Pesa transactions across every
 * service request, with the parent service request's name/email/type
 * joined in. Sorted newest-first.
 */
export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();

    const payments = await Payment.find()
      .sort({ createdAt: -1 })
      .lean();

    // Gather the unique service request IDs so we can join them in one query
    const srIds = [...new Set(payments.map((p) => p.serviceRequestId.toString()))];
    const serviceRequests = await ServiceRequest.find({ _id: { $in: srIds } })
      .lean();
    const srMap = new Map(serviceRequests.map((sr) => [sr._id.toString(), sr]));

    const data = payments.map((p) => {
      const sr = srMap.get(p.serviceRequestId.toString());
      return {
        id: p._id.toString(),
        serviceRequestId: p.serviceRequestId.toString(),
        transactionId: p.transactionId || null,
        amount: p.amount,
        currency: p.currency,
        phoneNumber: p.phoneNumber,
        firstName: p.firstName || null,
        lastName: p.lastName || null,
        email: p.email || null,
        status: p.status,
        paymentMethod: p.paymentMethod,
        checkoutRequestId: p.checkoutRequestId || null,
        apiRef: p.apiRef || null,
        createdAt: p.createdAt?.toISOString() || null,
        updatedAt: p.updatedAt?.toISOString() || null,
        // Joined service request fields
        serviceType: sr?.serviceType || null,
        serviceName: sr?.name || null,
        serviceEmail: sr?.email || null,
        serviceStatus: sr?.status || null,
      };
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json(
      { error: "Could not load transactions." },
      { status: 500 },
    );
  }
}
