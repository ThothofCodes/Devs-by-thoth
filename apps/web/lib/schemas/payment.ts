import { z } from "zod";

export const PAYMENT_STATUSES = [
  "pending",
  "completed",
  "failed",
  "cancelled",
] as const;

export const paymentCreateSchema = z.object({
  serviceRequestId: z.string().min(1, "Service request ID is required"),
  amount: z.number().positive("Amount must be positive"),
  phoneNumber: z.string().min(10, "Valid phone number is required"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email().optional(),
});

export type PaymentCreateInput = z.infer<typeof paymentCreateSchema>;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
