/**
 * M-Pesa Daraja API integration — hand-rolled REST calls.
 *
 * No well-established maintained npm wrapper for Daraja worth pinning a
 * version to, so raw fetch calls are the norm here. Handles OAuth token
 * fetch + STK Push + Transaction Status Query.
 *
 * Env vars required: MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET,
 * MPESA_PASSKEY, MPESA_SHORTCODE, MPESA_ENV (sandbox|production).
 */

const DARAJA_BASE: Record<string, string> = {
  sandbox: "https://sandbox.safaricom.co.ke",
  production: "https://api.safaricom.co.ke",
};

function getBaseUrl() {
  const env = process.env.MOA_ENV || "sandbox";
  return DARAJA_BASE[env] || DARAJA_BASE.sandbox;
}

// ---------- OAuth ----------

let cachedToken: { token: string; expiresAt: number } | null = null;

export async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;
  if (!key || !secret) {
    throw new Error("MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET must be set");
  }

  const credentials = Buffer.from(`${key}:${secret}`).toString("base64");
  const res = await fetch(`${getBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`, {
    method: "GET",
    headers: { Authorization: `Basic ${credentials}` },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`M-Pesa OAuth failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { access_token: string; expires_in: string };
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in) * 1000 - 60_000,
  };

  return cachedToken.token;
}

// ---------- STK Push ----------

export interface StkPushParams {
  phoneNumber: string; // 254XXXXXXXXXX
  amount: number; // whole KES — Daraja rejects decimals
  accountReference: string;
  transactionDesc?: string;
}

export interface StkPushResult {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

export async function initiateStkPush(params: StkPushParams): Promise<StkPushResult> {
  const token = await getAccessToken();

  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  if (!shortcode || !passkey) {
    throw new Error("MPESA_SHORTCODE and MPESA_PASSKEY must be set");
  }

  const timestamp = new Date()
    .toISOString()
    .replace(/[-T:Z.]/g, "")
    .substring(0, 14);

  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

  // Format phone: strip leading 0, ensure 254 prefix
  let phone = params.phoneNumber.replace(/\D/g, "");
  if (phone.startsWith("0")) {
    phone = `254${phone.substring(1)}`;
  }
  if (!phone.startsWith("254")) {
    phone = `254${phone}`;
  }

  const res = await fetch(`${getBaseUrl()}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(params.amount),
      PartyA: phone,
      PartyB: shortcode,
      PhoneNumber: phone,
      CallBackURL: `${process.env.HOST_URL || "https://devsbythoth.com"}/api/payments/mpesa/callback`,
      AccountReference: params.accountReference,
      TransactionDesc: params.transactionDesc || `Payment for ${params.accountReference}`,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`M-Pesa STK Push failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as StkPushResult;
  if (data.ResponseCode !== "0") {
    throw new Error(`M-Pesa STK Push error: ${data.ResponseDescription}`);
  }

  return data;
}

// ---------- Transaction Status Query ----------

export interface TransactionStatusResult {
  ResponseCode: string;
  ResponseDescription: string;
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResultCode: string;
  ResultDesc: string;
}

export async function queryTransactionStatus(
  checkoutRequestId: string,
): Promise<TransactionStatusResult> {
  const token = await getAccessToken();
  const shortcode = process.env.MPESA_SHORTCODE;
  if (!shortcode) {
    throw new Error("MPESA_SHORTCODE must be set");
  }

  const timestamp = new Date()
    .toISOString()
    .replace(/[-T:Z.]/g, "")
    .substring(0, 14);

  const passkey = process.env.MPESA_PASSKEY;
  if (!passkey) {
    throw new Error("MPESA_PASSKEY must be set");
  }

  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

  const res = await fetch(`${getBaseUrl()}/mpesa/transactionstatus/v1/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      Initiator: "safaricom",
      SecurityCredential: password,
      CommandID: "TransactionStatusQuery",
      TransactionID: "",
      PartyA: shortcode,
      IdentifierType: "4",
      ResultURL: `${process.env.HOST_URL || "https://devsbythoth.com"}/api/payments/mpesa/callback`,
      QueueTimeOutURL: `${process.env.HOST_URL || "https://devsbythoth.com"}/api/payments/mpesa/callback`,
      Remarks: `Query for ${checkoutRequestId}`,
      Occasion: "Transaction status query",
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`M-Pesa status query failed (${res.status}): ${body}`);
  }

  return (await res.json()) as TransactionStatusResult;
}
