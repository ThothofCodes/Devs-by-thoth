import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ServiceRequest } from "@/lib/models/service-request";
import { Payment } from "@/lib/models/payment";
import { initializeTransaction } from "@/lib/paystack";
import { Types } from "mongoose";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

/**
 * POST /api/payments/paystack/initialize
 *
 * Initializes a Paystack transaction for a service request.
 * Behind the internal-secret gate (called by apps/web only).
 *
 * Body: { serviceRequestId, amount, email, currency?, firstName?, lastName? }
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const allowed = checkRateLimit(`paystack-init:${ip}`, 5, 10 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests — please try again shortly." },
        { status: 429 },
      );
    }

    const body = await request.json();
    const { serviceRequestId, amount, email, currency, firstName, lastName } = body as {
      serviceRequestId: string;
      amount: number;
      email: string;
      currency?: string;
      firstName?: string;
      lastName?: string;
    };

    if (!serviceRequestId || !amount || !email) {
      return NextResponse.json(
        { error: "serviceRequestId, amount, and email are required." },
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

    const serviceRequest = await ServiceRequest.findById(serviceRequestId).lean();
    if (!serviceRequest) {
      return NextResponse.json(
        { error: "Service request not found." },
        { status: 404 },
      );
    }

    const apiRef = `PSK_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const resolvedEmail = email || serviceRequest.email;
    const resolvedFirstName = firstName || serviceRequest.name.split(" ")[0];
    const resolvedLastName = lastName || serviceRequest.name.split(" ").slice(1).join(" ") || "";

    // Create payment record
    const payment = await Payment.create({
      serviceRequestId: new Types.ObjectId(serviceRequestId),
      amount,
      currency: currency || "KES",
      phoneNumber: "",
      firstName: resolvedFirstName,
      lastName: resolvedLastName,
      email: resolvedEmail,
      apiRef,
      status: "pending",
      paymentMethod: "paystack",
      provider: "paystack",
    });

    // Initialize Paystack transaction
    // Amount in smallest unit: kobo for NGN, cents for USD
    const paystackAmount = currency === "USD" ? amount * 100 : amount * 100;

    const result = await initializeTransaction({
      email: resolvedEmail,
      amount: paystackAmount,
      currency: currency || "KES",
      reference: apiRef,
      callback_url: `${process.env.HOST_URL || "https://devsbythoth.com"}/api/payments/paystack/callback`,
      metadata: {
        serviceRequestId,
        paymentId: payment._id.toString(),
        serviceType: serviceRequest.serviceType,
      },
    });

    // Update payment with reference
    await Payment.findByIdAndUpdate(payment._id, {
      apiRef: result.data.reference,
    });

    // Mark service request as needing payment
    await ServiceRequest.findByIdAndUpdate(serviceRequestId, {
      paymentRequired: true,
      paymentAmount: amount,
      paymentStatus: "pending",
    });

    return NextResponse.json({
      success: true,
      authorizationUrl: result.data.authorization_url,
      reference: result.data.reference,
      paymentId: payment._id.toString(),
    });
  } catch (error: unknown) {
    console.error("Error initializing Paystack transaction:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to initialize payment",
      },
      { status: 500 },
    );
  }
}
