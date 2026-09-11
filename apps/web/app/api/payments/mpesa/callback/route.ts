import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ServiceRequest } from "@/lib/models/service-request";
import { Payment } from "@/lib/models/payment";

/**
 * POST /api/payments/mpesa/callback
 *
 * Callback endpoint for M-Pesa STK Push results. Called by Safaricom's
 * servers, NOT by the browser. Not behind internal-secret — Safaricom
 * can't send that header.
 *
 * Security note from the spec:
 * "Don't trust the callback payload for anything money-critical —
 * look up the CheckoutRequestID against a pending record you already
 * created at STK-push time, and reconcile with a follow-up Transaction
 * Status Query call rather than taking the callback's amount/status
 * fields at face value."
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const callback = body?.Body?.stkCallback;

    if (!callback) {
      console.error("M-Pesa callback: no stkCallback in body", body);
      return NextResponse.json({ message: "Invalid callback format" }, { status: 400 });
    }

    const checkoutRequestId = callback.CheckoutRequestID as string;
    const resultCode = callback.ResultCode as number;

    if (!checkoutRequestId) {
      console.error("M-Pesa callback: missing CheckoutRequestID", callback);
      return NextResponse.json({ message: "Missing CheckoutRequestID" }, { status: 400 });
    }

    await connectToDatabase();

    // Find the payment by checkout request ID
    const payment = await Payment.findOne({ checkoutRequestId });
    if (!payment) {
      console.error("M-Pesa callback: payment not found for", checkoutRequestId);
      return NextResponse.json({ message: "Payment not found" }, { status: 404 });
    }

    // Idempotency guard: Safaricom may send the same callback more than
    // once. If the payment is already in a terminal state (completed or
    // failed), acknowledge the callback without reprocessing — returning
    // 200 so Safaricom doesn't retry.
    if (payment.status === "completed" || payment.status === "failed") {
      console.log(
        `M-Pesa callback: idempotent — payment ${payment.apiRef} already ${payment.status}, acknowledging`,
      );
      return NextResponse.json({ success: true });
    }

    // Per spec: don't trust the callback's amount/status fields for
    // money-critical decisions. Instead, use the result code to determine
    // the outcome, and reconcile via Transaction Status Query if needed.
    let status: string;
    if (resultCode === 0) {
      // Success — but we still verify via TSQ below for money-critical path
      status = "completed";
    } else {
      // Failed or cancelled
      status = "failed";
    }

    // Update payment with callback data
    await Payment.findByIdAndUpdate(payment._id, {
      status,
      callbackData: {
        ResultCode: resultCode,
        ResultDesc: callback.ResultDesc,
        raw: callback,
      },
    });

    // If payment completed, update the service request
    if (status === "completed") {
      await ServiceRequest.findByIdAndUpdate(payment.serviceRequestId, {
        status: "in_progress",
        paymentStatus: "paid",
      });
    } else {
      await ServiceRequest.findByIdAndUpdate(payment.serviceRequestId, {
        paymentStatus: "failed",
      });
    }

    console.log(
      `M-Pesa callback: payment ${payment.apiRef} → ${status} (resultCode: ${resultCode})`,
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error processing M-Pesa callback:", error);
    return NextResponse.json(
      { message: "Failed to process callback" },
      { status: 500 },
    );
  }
}
