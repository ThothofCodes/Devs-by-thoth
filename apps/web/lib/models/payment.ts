import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

export interface IPayment {
  serviceRequestId: mongoose.Types.ObjectId;
  transactionId?: string;
  amount: number;
  currency: string;
  phoneNumber: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  status: string;
  paymentMethod: string;
  checkoutUrl?: string;
  checkoutRequestId?: string;
  apiRef?: string;
  callbackData?: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    serviceRequestId: { type: Schema.Types.ObjectId, ref: "ServiceRequest", required: true },
    transactionId: { type: String, default: "" },
    amount: { type: Number, required: true },
    currency: { type: String, required: true, default: "KES" },
    phoneNumber: { type: String, required: true },
    firstName: { type: String },
    lastName: { type: String },
    email: { type: String },
    status: { 
      type: String, 
      required: true, 
      enum: ["pending", "completed", "failed", "cancelled"],
      default: "pending"
    },
    paymentMethod: { type: String, required: true },
    checkoutUrl: { type: String },
    checkoutRequestId: { type: String },
    apiRef: { type: String },
    callbackData: { type: Object },
  },
  { timestamps: true },
);

// Use the models pattern to avoid recompilation errors in development
const Payment = (models.Payment || model("Payment", paymentSchema)) as mongoose.Model<IPayment>;

export { Payment };
