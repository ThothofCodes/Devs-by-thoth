import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

/**
 * Tracks active admin device sessions to enforce device limits.
 * Each session represents one logged-in device/browser.
 * Max 2 concurrent sessions allowed (this machine + one other).
 */
export interface IAdminSession {
  adminId: string;
  sessionId: string; // Unique session identifier stored in JWT
  deviceFingerprint: string; // Hash of User-Agent + other headers
  deviceLabel: string; // Human-readable device label
  ipAddress: string;
  userAgent: string;
  lastActiveAt: Date;
  createdAt: Date;
}

const adminSessionSchema = new Schema<IAdminSession>(
  {
    adminId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, unique: true },
    deviceFingerprint: { type: String, required: true },
    deviceLabel: { type: String, required: true },
    ipAddress: { type: String, required: true },
    userAgent: { type: String, required: true },
    lastActiveAt: { type: Date, required: true, default: Date.now },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  {
    timestamps: false,
  }
);

// Index for efficient lookups
adminSessionSchema.index({ adminId: 1, lastActiveAt: -1 });

const AdminSession =
  (models.AdminSession ||
    model("AdminSession", adminSessionSchema)) as mongoose.Model<IAdminSession>;

export { AdminSession };

/** Maximum number of concurrent admin sessions allowed */
export const MAX_ADMIN_SESSIONS = 2;
