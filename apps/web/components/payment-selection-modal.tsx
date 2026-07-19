import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2, AlertCircle, Smartphone, CreditCard } from "lucide-react";

type PaymentProvider = "mpesa" | "paystack";

interface PaymentSelectionModalProps {
  serviceRequestId: string;
  amount: number;
  currency: string;
  name: string;
  email: string;
  phone: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PaymentSelectionModal({
  serviceRequestId,
  amount,
  currency,
  name,
  email,
  phone,
  onClose,
  onSuccess,
}: PaymentSelectionModalProps) {
  const [provider, setProvider] = useState<PaymentProvider>("mpesa");
  const [phoneNumber, setPhoneNumber] = useState(phone);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      if (provider === "mpesa") {
        const res = await fetch("/api/payments/mpesa/stk-push", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceRequestId,
            amount,
            phoneNumber: phoneNumber.startsWith("0")
              ? `254${phoneNumber.substring(1)}`
              : phoneNumber.replace(/\D/g, ""),
            firstName: name.split(" ")[0],
            lastName: name.split(" ").slice(1).join(" ") || "",
            email,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          setError(data.message || "Failed to initiate M-Pesa payment");
          return;
        }

        setSuccess(true);
        setTimeout(() => onSuccess(), 3000);
      } else {
        // Paystack — redirect to authorization URL
        const res = await fetch("/api/payments/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceRequestId,
            amount,
            email,
            currency,
            firstName: name.split(" ")[0],
            lastName: name.split(" ").slice(1).join(" ") || "",
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          setError(data.message || "Failed to initialize Paystack payment");
          return;
        }

        // Redirect to Paystack checkout
        window.location.href = data.authorizationUrl;
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error("Payment error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Payment summary */}
          <div className="rounded-md border border-papyrus-dim/20 p-4">
            <p className="text-sm text-papyrus-dim">Amount due</p>
            <p className="font-display text-xl font-bold text-gold-bright">
              {currency === "KES" ? "KES" : "$"}
              {amount.toLocaleString()}
            </p>
          </div>

          {/* Provider selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setProvider("mpesa")}
              className={`flex items-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors ${
                provider === "mpesa"
                  ? "border-gold-bright bg-gold/10 text-gold-bright"
                  : "border-papyrus-dim/20 text-papyrus-dim hover:border-papyrus-dim/40"
              }`}
            >
              <Smartphone className="h-4 w-4" />
              M-Pesa
            </button>
            <button
              type="button"
              onClick={() => setProvider("paystack")}
              className={`flex items-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors ${
                provider === "paystack"
                  ? "border-gold-bright bg-gold/10 text-gold-bright"
                  : "border-papyrus-dim/20 text-papyrus-dim hover:border-papyrus-dim/40"
              }`}
            >
              <CreditCard className="h-4 w-4" />
              Paystack
            </button>
          </div>

          {/* Phone input for M-Pesa */}
          {provider === "mpesa" && (
            <div>
              <Label htmlFor="pay-phone">Phone Number</Label>
              <Input
                id="pay-phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="07XXXXXXXX or 254XXXXXXXXX"
                className="mt-1"
              />
              <p className="mt-1 text-xs text-papyrus-dim">
                You&apos;ll receive an STK push prompt on this number.
              </p>
            </div>
          )}

          {/* Email display for Paystack */}
          {provider === "paystack" && (
            <div>
              <Label>Email</Label>
              <p className="mt-1 text-sm text-papyrus">{email}</p>
              <p className="mt-1 text-xs text-papyrus-dim">
                You&apos;ll be redirected to Paystack to complete payment.
              </p>
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">
                {provider === "mpesa"
                  ? "Payment initiated! Check your phone for the STK push prompt."
                  : "Redirecting to Paystack..."}
              </AlertDescription>
            </Alert>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handlePayment}
            disabled={loading || success}
            className="flex-1"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : success ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Done
              </>
            ) : (
              `Pay with ${provider === "mpesa" ? "M-Pesa" : "Paystack"}`
            )}
          </Button>
          <Button variant="ghost" onClick={onClose} disabled={loading} className="flex-1">
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
