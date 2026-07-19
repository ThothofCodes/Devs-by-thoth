import { z } from "zod";

// Must match the service slugs in apps/web/lib/services-catalog.ts.
// Update both files when adding or removing a service option.
export const SERVICE_TYPES_FRONTEND = [
  "business-registration",
  "birth-certificate",
  "logo-design",
  "poster-design",
  "banner-design",
  "business-card-design",
  "social-media-kit",
] as const;

export const serviceRequestSchema = z.object({
  serviceType: z.enum(SERVICE_TYPES_FRONTEND, {
    required_error: "Please select a service type",
    invalid_type_error: "Service type must be one of the provided options"
  }),
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be less than 200 characters")
    .regex(/^[^<>{}]*$/, 'Name contains invalid characters'),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email")
    .max(320, "Email must be less than 320 characters"),
  phone: z
    .string()
    .optional()
    .transform((val) => val?.trim())
    .refine(
      (val) => !val || /^[+]?[0-9][0-9]{0,15}([.\- ]?[0-9]+)*/.test(val || ""),
      {
        message: "Please enter a valid phone number",
      }
    ),
  details: z
    .string()
    .min(1, "Details are required")
    .max(4000, "Details must be less than 4000 characters")
    .regex(/^[^<>{}]*$/, 'Details contain invalid characters'),
  attachmentNote: z
    .string()
    .max(500, "Attachment note must be less than 500 characters")
    .regex(/^[^<>{}]*$/, 'Attachment note contains invalid characters')
    .optional(),
});

export type ServiceRequestFormValues = z.infer<typeof serviceRequestSchema>;
