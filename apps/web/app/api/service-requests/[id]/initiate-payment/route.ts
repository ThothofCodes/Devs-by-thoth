import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ServiceRequest } from "@/lib/models/service-request";
import { Payment } from "@/lib/models/payment";
import { Types } from "mongoose";
import IntaSend from "intasend-node";

// Lazy-init IntaSend to avoid import errors when env vars aren't set
let intasend: InstanceType<typeof IntaSend> | null = null;
function getIntaSend() {
  if (!intasend) {
    intasend = new IntaSend(
      process.env.INTASEND_PUBLISHABLE_KEY!,
      process.env.INTASEND_SECRET_KEY!,
      process.env.NODE_ENV !== "production",
    );
  }
  return intasend;
}

/**
 * Public endpoint — initiates an MPESA STK Push payment for a service
 * request. No session required (the user just submitted the form).
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: serviceRequestId } = await params;

  let paymentId: Types.ObjectId | null = null;

  try {
    const body = await request.json();
    const { amount, phoneNumber, firstName, lastName, email } = body as {
      amount: number;
      phoneNumber: string;
      firstName?: string;
      lastName?: string;
      email?: string;
    };

    if (!amount || !phoneNumber) {
      return NextResponse.json(
        { error: "Amount and phone number are required." },
        { status: 400 },
      );
    }

    if (!Types.ObjectId.isValid(serviceRequestId)) {
      return NextResponse.json(
        { error: "Invalid service request ID." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    // Verify that the service request exists
    const serviceRequest = await ServiceRequest.findById(serviceRequestId).lean();
    if (!serviceRequest) {
      return NextResponse.json(
        { error: "Service request not found." },
        { status: 404 },
      );
    }

    // Generate a unique API reference for this transaction
    const apiRef = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Resolve names from the service request if not provided
    const resolvedFirstName = firstName || serviceRequest.name.split(" ")[0];
    const resolvedLastName =
      lastName || serviceRequest.name.split(" ").slice(1).join(" ") || "";
    const resolvedEmail = email || serviceRequest.email;

    // Create the payment record in pending state
    const payment = await Payment.create({
      serviceRequestId: new Types.ObjectId(serviceRequestId),
      amount,
      currency: "KES",
      phoneNumber,
      firstName: resolvedFirstName,
      lastName: resolvedLastName,
      email: resolvedEmail,
      apiRef,
      status: "pending",
      paymentMethod: "MPESA_STK_PUSH",
    });
    paymentId = payment._id;

    // Initiate STK Push via IntaSend
    const as = getIntaSend();
    const collection = as.collection();
    const response = await collection.mpesaStkPush({
      first_name: resolvedFirstName,
      last_name: resolvedLastName,
      email: resolvedEmail,
      host: process.env.HOST_URL || "https://yourwebsite.com",
      amount,
      phone_number: phoneNumber.startsWith("0")
        ? `254${phoneNumber.substring(1)}`
        : phoneNumber.replace(/\D/g, ""),
      api_ref: apiRef,
    });

    // Update payment record with checkout info
    await Payment.findByIdAndUpdate(payment._id, {
      checkoutUrl: response.checkout_url,
      checkoutRequestId: response.checkout_request_id,
    });

    return NextResponse.json({
      success: true,
      message: "STK Push initiated successfully",
      checkoutUrl: response.checkout_url,
      checkoutRequestId: response.checkout_request_id,
    });
  } catch (error: unknown) {
    console.error("Error initiating STK Push:", error);

    // Clean up the pending payment record on failure
    if (paymentId) {
      await Payment.findByIdAndUpdate(paymentId, {
        status: "failed",
        callbackData: {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      }).catch(() => {});
    }

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to initiate payment",
      },
      { status: 500 },
    );
  }
}
