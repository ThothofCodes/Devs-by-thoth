"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { serviceRequestSchema, ServiceRequestFormValues } from "@/lib/schemas/service-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2, AlertCircle, CreditCard } from "lucide-react";
import { createServiceRequest } from "@/lib/service-requests";
import { getPackageByServiceType } from "@/lib/service-packages";
import PaymentSelectionModal from "./payment-selection-modal";

interface ServiceRequestFormProps {
  initialServiceType?: string;
}

export default function ServiceRequestForm({ initialServiceType }: ServiceRequestFormProps) {
  const [submitState, setSubmitState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState<{
    serviceRequestId: string;
    amount: number;
    currency: string;
    name: string;
    email: string;
    phone: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<ServiceRequestFormValues>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: {
      serviceType: (initialServiceType as ServiceRequestFormValues["serviceType"]) || "business-registration",
      name: "",
      email: "",
      phone: "",
      details: "",
      attachmentNote: "",
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library -- watch() is stable in react-hook-form, false positive from React Compiler plugin
  const serviceType = watch("serviceType");
  const pkg = getPackageByServiceType(serviceType);

  async function onSubmit(values: ServiceRequestFormValues) {
    setSubmitState("submitting");

    try {
      const result = await createServiceRequest(values);

      if (result.success && result.serviceRequestId) {
        // Check if this service type has a fixed-price package
        const servicePackage = getPackageByServiceType(values.serviceType);

        if (servicePackage) {
          // Design service — offer instant checkout
          setPaymentData({
            serviceRequestId: result.serviceRequestId,
            amount: servicePackage.price,
            currency: servicePackage.currency,
            name: values.name,
            email: values.email,
            phone: values.phone || "",
          });
          setShowPaymentModal(true);
        } else if (result.requiresPayment && result.paymentAmount) {
          // Registration service with payment required
          setPaymentData({
            serviceRequestId: result.serviceRequestId,
            amount: result.paymentAmount,
            currency: "KES",
            name: values.name,
            email: values.email,
            phone: values.phone || "",
          });
          setShowPaymentModal(true);
        } else {
          // Quote-based — no payment needed
          setSubmitState("success");
          setSubmitMessage("Service request submitted! We'll email you a quote within 1–2 business days.");
          reset();
        }
      } else {
        setSubmitState("error");
        setSubmitMessage(result.message || "Failed to submit service request");
      }
    } catch (error) {
      setSubmitState("error");
      setSubmitMessage("An error occurred while submitting your request. Please try again.");
      console.error("Submission error:", error);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-foreground">Request a Service</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="serviceType">Service Type</Label>
              <Select
                value={watch("serviceType")}
                onValueChange={(value: string) => setValue("serviceType", value as ServiceRequestFormValues["serviceType"])}
              >
                <SelectTrigger id="serviceType" className="w-full">
                  <SelectValue placeholder="Select a service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="business-registration">Business Registration</SelectItem>
                  <SelectItem value="birth-certificate">Birth Certificate</SelectItem>
                  <SelectItem value="logo-design">Logo Design</SelectItem>
                  <SelectItem value="poster-design">Poster Design</SelectItem>
                  <SelectItem value="banner-design">Banner Design</SelectItem>
                  <SelectItem value="business-card-design">Business Cards &amp; Stationery</SelectItem>
                  <SelectItem value="social-media-kit">Social Media Kit</SelectItem>
                </SelectContent>
              </Select>
              {errors.serviceType && (
                <p className="mt-1 text-sm text-destructive">{errors.serviceType.message}</p>
              )}
            </div>

            {/* Show fixed price for design packages */}
            {pkg && (
              <div className="flex items-center justify-between rounded-lg border border-gold-bright/30 bg-gold/5 p-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-gold-bright" />
                  <span className="text-sm font-medium text-papyrus">Fixed price — instant checkout</span>
                </div>
                <span className="font-display text-lg font-bold text-gold-bright">
                  {pkg.currency === "KES" ? "KES" : "$"}
                  {pkg.price.toLocaleString()}
                </span>
              </div>
            )}

            {/* Show deliverables for design packages */}
            {pkg && (
              <div className="rounded-lg border border-papyrus-dim/20 p-4">
                <p className="mb-2 text-sm font-medium text-papyrus">What&apos;s included:</p>
                <ul className="space-y-1">
                  {pkg.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-sm text-papyrus-dim">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" {...register("name")} placeholder="John Doe" />
              {errors.name && (
                <p className="mt-1 text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} placeholder="john@example.com" />
              {errors.email && (
                <p className="mt-1 text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="phone">Phone Number {pkg ? "(for M-Pesa)" : "(optional)"}</Label>
              <Input id="phone" type="tel" {...register("phone")} placeholder="+254..." />
              {errors.phone && (
                <p className="mt-1 text-sm text-destructive">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="details">Service Details</Label>
              <Textarea
                id="details"
                {...register("details")}
                placeholder="Provide detailed information about your service request..."
                rows={4}
              />
              {errors.details && (
                <p className="mt-1 text-sm text-destructive">{errors.details.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="attachmentNote">Additional Notes</Label>
              <Textarea
                id="attachmentNote"
                {...register("attachmentNote")}
                placeholder="Any additional information or notes..."
                rows={2}
              />
              {errors.attachmentNote && (
                <p className="mt-1 text-sm text-destructive">{errors.attachmentNote.message}</p>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitState === "submitting"}>
            {submitState === "submitting" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : pkg ? (
              `Pay ${pkg.currency === "KES" ? "KES" : "$"}${pkg.price.toLocaleString()} — Get Started`
            ) : (
              "Submit Request"
            )}
          </Button>

          {submitState === "success" && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">{submitMessage}</AlertDescription>
            </Alert>
          )}

          {submitState === "error" && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-700">{submitMessage}</AlertDescription>
            </Alert>
          )}
        </form>

        {showPaymentModal && paymentData && (
          <PaymentSelectionModal
            serviceRequestId={paymentData.serviceRequestId}
            amount={paymentData.amount}
            currency={paymentData.currency}
            name={paymentData.name}
            email={paymentData.email}
            phone={paymentData.phone}
            onClose={() => {
              setShowPaymentModal(false);
              setPaymentData(null);
              if (submitState === "success") {
                reset();
              }
            }}
            onSuccess={() => {
              setSubmitState("success");
              setSubmitMessage("Payment initiated successfully! Check your phone or follow the redirect to complete.");
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}
