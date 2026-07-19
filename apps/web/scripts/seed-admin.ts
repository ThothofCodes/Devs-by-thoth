/**
 * Bootstraps (or resets) the single admin account. There is
 * deliberately no public sign-up route for a one-admin site -- this
 * script, run with real environment variables in hand, is the only way
 * an account gets created.
 *
 * Usage:
 *   MONGODB_URI=... ADMIN_EMAIL=... ADMIN_INITIAL_PASSWORD=... npm run seed:admin
 */
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Admin } from "../lib/models/admin.js";

async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_INITIAL_PASSWORD;

  if (!uri || !email || !password) {
    console.error(
      "Set MONGODB_URI, ADMIN_EMAIL, and ADMIN_INITIAL_PASSWORD before running this script.",
    );
    process.exit(1);
  }

  await mongoose.connect(uri);

  const passwordHash = await bcrypt.hash(password, 12);
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await Admin.findOne({ email: normalizedEmail });

  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    console.warn(
      `Updated existing admin ${normalizedEmail}.`,
    );
  } else {
    await Admin.create({
      email: normalizedEmail,
      passwordHash,
      role: "owner",
    });
    console.warn(
      `Created admin ${normalizedEmail}.`,
    );
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
