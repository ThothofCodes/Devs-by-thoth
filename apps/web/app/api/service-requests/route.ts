import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serviceRequestSchema } from "@/lib/schemas/service-request";
import { connectToDatabase } from "@/lib/db";
import { ServiceRequest } from "@/lib/models/service-request";
import { getPackageByServiceType } from "@/lib/service-packages";

/**
 * Public endpoint — creates a service request. Rate-limited.
 * Design services with fixed pricing return requiresPayment: true
 * so the frontend can open the payment selection modal. Registration
 * services remain quote-based (no payment required at submission).
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const allowed = checkRateLimit(`service-request:${ip}`, 5, 10 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests — please try again shortly." },
        { status: 429 },
      );
    }

    await connectToDatabase();

    const body = await request.json();
    const validatedData = serviceRequestSchema.parse(body);

    const sanitizedData = {
      ...validatedData,
      name: validatedData.name.trim().substring(0, 200),
      email: validatedData.email.trim().toLowerCase().substring(0, 320),
      phone: validatedData.phone?.trim().substring(0, 30),
      details: validatedData.details.trim().substring(0, 4000),
      attachmentNote: validatedData.attachmentNote?.trim().substring(0, 500),
    };

    // Check if this service has a fixed-price package
    const servicePackage = getPackageByServiceType(sanitizedData.serviceType);

    // Create service request
    const serviceRequest = await ServiceRequest.create({
      serviceType: sanitizedData.serviceType,
      name: sanitizedData.name,
      email: sanitizedData.email,
      phone: sanitizedData.phone,
      details: sanitizedData.details,
      attachmentNote: sanitizedData.attachmentNote,
      paymentRequired: !!servicePackage,
      paymentAmount: servicePackage?.price,
      paymentStatus: servicePackage ? "pending" : "not_paid",
    });

    return NextResponse.json({
      id: serviceRequest._id.toString(),
      success: true,
      requiresPayment: !!servicePackage,
      paymentAmount: servicePackage?.price,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "ZodError") {
      const zodError = error as unknown as { errors: Record<string, unknown>[] };
      return NextResponse.json(
        { message: "Invalid input", errors: zodError.errors },
        { status: 400 },
      );
    }
    console.error("Error creating service request:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
