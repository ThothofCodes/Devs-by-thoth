import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

export interface IService {
  slug: string;
  title: string;
  description: string;
  category: "registration" | "design";
  price?: number;
  currency?: "KES" | "USD";
  deliverables?: string[];
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const serviceSchema = new Schema<IService>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"],
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      required: true,
      enum: ["registration", "design"],
    },
    price: {
      type: Number,
      min: 0,
    },
    currency: {
      type: String,
      enum: ["KES", "USD"],
    },
    deliverables: [
      {
        type: String,
        maxlength: 200,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const Service = (models.Service || model("Service", serviceSchema)) as mongoose.Model<IService>;

export { Service };
