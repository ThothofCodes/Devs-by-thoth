import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectToDatabase } from "@/lib/db";
import { ServiceRequest } from "@/lib/models/service-request";
import { Payment } from "@/lib/models/payment";

/**
 * Callback endpoint to receive payment status updates from IntaSend.
 * This is called by IntaSend's servers, not by the browser.
 *
 * IntaSend uses a "challenge" string mechanism for webhook verification:
 * - Configure a challenge string in your IntaSend dashboard.
 * - IntaSend includes it in every webhook POST payload.
 * - We verify it matches INTASEND_WEBHOOK_CHALLENGE before processing.
 * - Returns 401 if the challenge is missing or does not match.
 */
export async function POST(request: Request) {
  try {
    const callbackData = await request.json();

    // Verify the webhook challenge (IntaSend's signature mechanism)
    const expectedChallenge = process.env.INTASEND_WEBHOOK_CHALLENGE;
    if (expectedChallenge) {
      const receivedChallenge = callbackData.challenge;
      if (!receivedChallenge) {
        console.error("Webhook challenge missing from payload");
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }
      // Timing-safe comparison to prevent timing attacks
      const expectedBuf = Buffer.from(expectedChallenge, "utf-8");
      const receivedBuf = Buffer.from(receivedChallenge, "utf-8");
      if (expectedBuf.length !== receivedBuf.length || !crypto.timingSafeEqual(expectedBuf, receivedBuf)) {
        console.error("Webhook challenge verification failed");
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }
    } else {
      // No challenge configured — reject in production, warn in development
      if (process.env.NODE_ENV === "production") {
        console.error("INTASEND_WEBHOOK_CHALLENGE not set — rejecting webhook in production");
        return NextResponse.json({ message: "Webhook verification not configured" }, { status: 500 });
      }
      console.error("INTASEND_WEBHOOK_CHALLENGE not set — allowing unverified webhook in development");
    }

    await connectToDatabase();

    // Find the payment by apiRef or checkout_request_id
    const payment = await Payment.findOne({
      $or: [
        { apiRef: callbackData.api_ref },
        { checkoutRequestId: callbackData.checkout_request_id },
      ],
    });

    if (!payment) {
      console.error("Payment not found for callback:", callbackData);
      return NextResponse.json({ message: "Payment not found" }, { status: 404 });
    }

    // Idempotency: skip if payment already completed
    if (payment.status === "completed") {
      console.error(`Payment ${payment.apiRef} already completed — skipping duplicate callback`);
      return NextResponse.json({ success: true, message: "Already processed" });
    }

    // Determine status from callback data
    const callbackStatus = callbackData.status as string | undefined;
    let status = payment.status;
    if (callbackStatus === "COMPLETED" || callbackStatus === "SUCCESS") {
      status = "completed";
    } else if (callbackStatus === "FAILED") {
      status = "failed";
    } else if (callbackStatus === "CANCELLED") {
      status = "cancelled";
    }

    // Update the payment record
    await Payment.findByIdAndUpdate(payment._id, {
      status,
      callbackData,
      transactionId: callbackData.transaction_id || payment.transactionId,
    });

    // If payment completed, move the service request to in-progress
    if (status === "completed") {
      await ServiceRequest.findByIdAndUpdate(payment.serviceRequestId, {
        status: "in_progress",
      });
    }

    console.error(`Payment ${payment.apiRef} status updated to ${status}`);

    return NextResponse.json({
      success: true,
      message: "Callback processed successfully",
      paymentId: payment._id,
    });
  } catch (error) {
    console.error("Error processing callback:", error);
    return NextResponse.json(
      { message: "Failed to process callback" },
      { status: 500 },
    );
  }
}
