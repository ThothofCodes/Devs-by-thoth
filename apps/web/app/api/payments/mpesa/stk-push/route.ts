import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ServiceRequest } from "@/lib/models/service-request";
import { Payment } from "@/lib/models/payment";
import { initiateStkPush } from "@/lib/mpesa";
import { Types } from "mongoose";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

/**
 * POST /api/payments/mpesa/stk-push
 *
 * Initiates an M-Pesa STK Push payment for a service request.
 * Behind the usual internal-secret gate (or rate-limited for public use).
 *
 * Body: { serviceRequestId, amount, phoneNumber, firstName?, lastName?, email? }
 */
export async function POST(request: Request) {
  try {
    // Rate limit: 5 attempts per 10 minutes per IP
    const ip = getClientIp(request);
    const allowed = checkRateLimit(`mpesa-stk:${ip}`, 5, 10 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests — please try again shortly." },
        { status: 429 },
      );
    }

    const body = await request.json();
    const { serviceRequestId, amount, phoneNumber, firstName, lastName, email } = body as {
      serviceRequestId: string;
      amount: number;
      phoneNumber: string;
      firstName?: string;
      lastName?: string;
      email?: string;
    };

    if (!serviceRequestId || !amount || !phoneNumber) {
      return NextResponse.json(
        { error: "serviceRequestId, amount, and phoneNumber are required." },
        { status: 400 },
      );
    }

    if (!Types.ObjectId.isValid(serviceRequestId)) {
      return NextResponse.json(
        { error: "Invalid service request ID." },
        { status: 400 },
      );
    }

    if (amount <= 0 || !Number.isInteger(amount)) {
      return NextResponse.json(
        { error: "Amount must be a positive whole number (KES)." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    // Verify the service request exists
    const serviceRequest = await ServiceRequest.findById(serviceRequestId).lean();
    if (!serviceRequest) {
      return NextResponse.json(
        { error: "Service request not found." },
        { status: 404 },
      );
    }

    const apiRef = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const resolvedFirstName = firstName || serviceRequest.name.split(" ")[0];
    const resolvedLastName = lastName || serviceRequest.name.split(" ").slice(1).join(" ") || "";
    const resolvedEmail = email || serviceRequest.email;

    // Create payment record in pending state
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
      paymentMethod: "mpesa",
      provider: "mpesa",
    });

    // Initiate STK Push
    const stkResult = await initiateStkPush({
      phoneNumber,
      amount,
      accountReference: apiRef,
      transactionDesc: `Payment for service request ${serviceRequestId}`,
    });

    // Update payment record with checkout info
    await Payment.findByIdAndUpdate(payment._id, {
      checkoutRequestId: stkResult.CheckoutRequestID,
      callbackData: {
        MerchantRequestID: stkResult.MerchantRequestID,
        CustomerMessage: stkResult.CustomerMessage,
      },
    });

    // Mark the service request as needing payment
    await ServiceRequest.findByIdAndUpdate(serviceRequestId, {
      paymentRequired: true,
      paymentAmount: amount,
      paymentStatus: "pending",
    });

    return NextResponse.json({
      success: true,
      message: "STK Push initiated — check your phone for the payment prompt.",
      checkoutRequestId: stkResult.CheckoutRequestID,
      paymentId: payment._id.toString(),
    });
  } catch (error: unknown) {
    console.error("Error initiating M-Pesa STK Push:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to initiate payment",
      },
      { status: 500 },
    );
  }
}
