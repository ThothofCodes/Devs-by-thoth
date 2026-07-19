import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

// Define the service types and statuses that match the schema
const SERVICE_TYPES = [
  "business-registration",
  "birth-certificate",
  "logo-design",
  "poster-design",
  "banner-design",
  "business-card-design",
  "social-media-kit"
] as const;

const SERVICE_REQUEST_STATUSES = [
  "new",
  "in_review",
  "in_progress",
  "completed",
  "archived",
] as const;

export interface IServiceRequest {
  serviceType: string;
  name: string;
  email: string;
  phone?: string;
  details: string;
  attachmentNote?: string;
  status: string;
  paymentRequired?: boolean;
  paymentAmount?: number;
  paymentStatus?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const serviceRequestSchema = new Schema<IServiceRequest>(
  {
    serviceType: { 
      type: String, 
      enum: SERVICE_TYPES, 
      required: true 
    },
    name: { 
      type: String, 
      required: true, 
      trim: true,
      maxlength: 200,
      minlength: 1,
      match: [/^[^<>{}]*$/, 'Name contains invalid characters']
    },
    email: { 
      type: String, 
      required: true, 
      trim: true, 
      lowercase: true,
      maxlength: 320,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/, 'Please enter a valid email'] 
    },
    phone: { 
      type: String, 
      trim: true,
      maxlength: 30,
      match: [/^[+]?[0-9][0-9]{0,15}([.\- ]?[0-9]+)*/, 'Please enter a valid phone number'] 
    },
    details: { 
      type: String, 
      required: true,
      maxlength: 4000,
      minlength: 1,
      match: [/^[^<>{}]*$/, 'Details contain invalid characters'] 
    },
    attachmentNote: { 
      type: String,
      maxlength: 500,
      match: [/^[^<>{}]*$/, 'Attachment note contains invalid characters'] 
    },
    status: {
      type: String,
      enum: SERVICE_REQUEST_STATUSES,
      default: "new",
    },
    paymentRequired: { 
      type: Boolean, 
      default: false 
    },
    paymentAmount: { 
      type: Number 
    },
    paymentStatus: { 
      type: String, 
      enum: ['not_paid', 'pending', 'paid', 'failed'],
      default: 'not_paid'
    },
  },
  { timestamps: true },
);

// Use the models pattern to avoid recompilation errors in Next.js hot reload
const ServiceRequest = (models.ServiceRequest || model("ServiceRequest", serviceRequestSchema)) as mongoose.Model<IServiceRequest>;

export { ServiceRequest, SERVICE_TYPES, SERVICE_REQUEST_STATUSES };
