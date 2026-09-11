import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ServiceRequest } from "@/lib/models/service-request";
import { Payment } from "@/lib/models/payment";
import { verifyTransaction, verifyWebhookSignature } from "@/lib/paystack";

/**
 * POST /api/payments/paystack/webhook
 *
 * Paystack webhook handler. Not behind internal-secret — Paystack
 * signs this with x-paystack-signature instead.
 *
 * Security: verify the HMAC SHA512 signature over the raw body
 * using PAYSTACK_SECRET_KEY before touching the DB.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-paystack-signature");

    if (!signature) {
      console.error("Paystack webhook: missing x-paystack-signature header");
      return NextResponse.json({ message: "Missing signature" }, { status: 401 });
    }

    // Verify signature
    const isValid = verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      console.error("Paystack webhook: invalid signature");
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody) as {
      event: string;
      data: {
        reference: string;
        status: string;
        amount: number;
        paid_at: string;
        gateway_response: string;
        customer: { email: string };
        metadata: Record<string, unknown>;
      };
    };

    if (event.event !== "charge.success") {
      // We only care about successful charges
      return NextResponse.json({ message: "Event ignored" }, { status: 200 });
    }

    const { reference } = event.data;

    await connectToDatabase();

    // Find payment by reference
    const payment = await Payment.findOne({ apiRef: reference });
    if (!payment) {
      console.error("Paystack webhook: payment not found for reference", reference);
      return NextResponse.json({ message: "Payment not found" }, { status: 404 });
    }

    // Idempotency guard: Paystack may resend webhooks. If the payment is
    // already completed, acknowledge without reprocessing.
    if (payment.status === "completed") {
      console.log(
        `Paystack webhook: idempotent — payment ${reference} already completed, acknowledging`,
      );
      return NextResponse.json({ success: true });
    }

    // Verify with Paystack API (don't trust the webhook payload alone)
    const verification = await verifyTransaction(reference);
    if (!verification.data || verification.data.status !== "success") {
      console.error("Paystack webhook: verification failed for", reference);
      return NextResponse.json({ message: "Verification failed" }, { status: 400 });
    }

    // Update payment
    await Payment.findByIdAndUpdate(payment._id, {
      status: "completed",
      transactionId: String(verification.data.id),
      callbackData: {
        event: event.event,
        gateway_response: event.data.gateway_response,
        paid_at: event.data.paid_at,
      },
    });

    // Update service request
    await ServiceRequest.findByIdAndUpdate(payment.serviceRequestId, {
      status: "in_progress",
      paymentStatus: "paid",
    });

    console.log(`Paystack webhook: payment ${reference} → completed`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error processing Paystack webhook:", error);
    return NextResponse.json(
      { message: "Failed to process webhook" },
      { status: 500 },
    );
  }
}
