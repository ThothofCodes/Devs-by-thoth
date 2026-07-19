import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

export interface ICommodity {
  slug: string;
  title: string;
  description: string;
  category: "starter-kits" | "blueprints" | "templates";
  price: number;
  currency: "KES" | "USD";
  externalUrl: string;
  badge?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const commoditySchema = new Schema<ICommodity>(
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
      maxlength: 2000,
    },
    category: {
      type: String,
      required: true,
      enum: ["starter-kits", "blueprints", "templates"],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      enum: ["KES", "USD"],
      default: "USD",
    },
    externalUrl: {
      type: String,
      required: true,
      trim: true,
    },
    badge: {
      type: String,
      maxlength: 50,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const Commodity = (models.Commodity || model("Commodity", commoditySchema)) as mongoose.Model<ICommodity>;

export { Commodity };
