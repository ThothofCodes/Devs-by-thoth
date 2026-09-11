/**
 * Shared owner-session guard for admin API routes.
 *
 * Every admin route handler under app/api/admin/* needs to verify that
 * the caller is the site owner before proceeding. This was previously
 * copy-pasted into each route file; centralising it here means the
 * check is defined once and any change (e.g. adding role hierarchy,
 * rate limiting, or audit logging) propagates to all admin endpoints
 * automatically.
 */
import { auth } from "@/lib/auth";

export async function requireOwnerSession() {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return null;
  }
  return session;
}
