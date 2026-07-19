/**
 * Paystack integration — raw fetch calls.
 *
 * Paystack's REST API is simple enough that raw fetch calls are
 * standard practice. Handles transaction initialization and
 * verification. Env vars required: PAYSTACK_SECRET_KEY.
 */

const PAYSTACK_BASE = "https://api.paystack.co";

function getSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    throw new Error("PAYSTACK_SECRET_KEY must be set");
  }
  return key;
}

function headers() {
  return {
    Authorization: `Bearer ${getSecretKey()}`,
    "Content-Type": "application/json",
  };
}

// ---------- Initialize Transaction ----------

export interface PaystackInitParams {
  email: string;
  amount: number; // in smallest currency unit (kobo for NGN, cents for USD)
  currency?: string;
  reference?: string;
  callback_url?: string;
  metadata?: Record<string, unknown>;
}

export interface PaystackInitResult {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export async function initializeTransaction(
  params: PaystackInitParams,
): Promise<PaystackInitResult> {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      email: params.email,
      amount: Math.round(params.amount),
      currency: params.currency || "KES",
      reference: params.reference,
      callback_url: params.callback_url,
      metadata: params.metadata,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Paystack init failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as PaystackInitResult;
  if (!data.status) {
    throw new Error(`Paystack init error: ${data.message}`);
  }

  return data;
}

// ---------- Verify Transaction ----------

export interface PaystackVerifyResult {
  status: boolean;
  message: string;
  data: {
    id: number;
    domain: string;
    status: string;
    reference: string;
    amount: number;
    message: string | null;
    gateway_response: string;
    paid_at: string;
    created_at: string;
    channel: string;
    currency: string;
    metadata: Record<string, unknown>;
    customer: {
      id: number;
      email: string;
    };
  };
}

export async function verifyTransaction(
  reference: string,
): Promise<PaystackVerifyResult> {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/verify/${reference}`, {
    method: "GET",
    headers: headers(),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Paystack verify failed (${res.status}): ${body}`);
  }

  return (await res.json()) as PaystackVerifyResult;
}

// ---------- Webhook Signature Verification ----------

/**
 * Verify the x-paystack-signature header using HMAC SHA512
 * over the raw request body with PAYSTACK_SECRET_KEY.
 *
 * From the spec: "verify the x-paystack-signature header — HMAC
 * SHA512 over the raw body using PAYSTACK_SECRET_KEY. Reject
 * anything that doesn't match before touching the DB."
 */
import crypto from "crypto";

export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
): boolean {
  const secret = getSecretKey();
  const expected = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");
  return expected === signature;
}
