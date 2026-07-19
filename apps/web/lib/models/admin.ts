import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

/**
 * A single-document collection -- this is a one-admin site (see Section
 * XI of the blueprint), not a multi-tenant user system. Seeded once via
 * `npm run seed:admin` (scripts/seed-admin.ts); there is deliberately no
 * public sign-up route.
 */
export interface IAdmin {
  email: string;
  passwordHash: string;
  role: string;
}

const adminSchema = new Schema<IAdmin>({
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true, default: "owner", enum: ["owner"] },
});

// Use the models pattern to avoid recompilation errors in Next.js hot reload
const Admin = (models.Admin || model("Admin", adminSchema)) as mongoose.Model<IAdmin>;

export { Admin };
