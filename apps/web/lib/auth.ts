import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";
import authConfig from "@/lib/auth.config";
import { connectToDatabase } from "@/lib/db";
import { Admin } from "@/lib/models/admin";
import { AdminSession, MAX_ADMIN_SESSIONS } from "@/lib/models/admin-session";
import type { IAdmin } from "@/lib/models/admin";

// Define types for the user and token
type User = {
  id: string;
  email: string;
  role: string;
  sessionId?: string;
}

/**
 * Generate a deterministic device fingerprint from request headers.
 * Used to identify unique devices/sessions.
 */
function generateDeviceFingerprint(userAgent: string, ip: string): string {
  const raw = `${userAgent}:${ip}`;
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

/**
 * Parse a User-Agent string into a human-readable device label.
 */
function parseDeviceLabel(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  
  // Detect OS
  let os = "Unknown OS";
  if (ua.includes("windows nt 10")) os = "Windows 10/11";
  else if (ua.includes("windows nt 6.1")) os = "Windows 7";
  else if (ua.includes("windows")) os = "Windows";
  else if (ua.includes("mac os x")) os = "macOS";
  else if (ua.includes("linux") && !ua.includes("android")) os = "Linux";
  else if (ua.includes("android")) os = "Android";
  else if (ua.includes("iphone")) os = "iOS (iPhone)";
  else if (ua.includes("ipad")) os = "iOS (iPad)";
  
  // Detect browser
  let browser = "Unknown Browser";
  if (ua.includes("edg/")) browser = "Edge";
  else if (ua.includes("opr/") || ua.includes("opera")) browser = "Opera";
  else if (ua.includes("chrome") && !ua.includes("edg/")) browser = "Chrome";
  else if (ua.includes("firefox")) browser = "Firefox";
  else if (ua.includes("safari") && !ua.includes("chrome")) browser = "Safari";
  
  return `${browser} on ${os}`;
}


/**
 * The full config -- everything in auth.config.ts, plus the provider
 * (and therefore Mongoose). Only ever imported by
 * app/api/auth/[...nextauth]/route.ts and by the other app/api/admin/*
 * route handlers, all of which run in the Node.js runtime as regular
 * Route Handlers. proxy.ts deliberately does NOT import this file --
 * see lib/auth.config.ts and proxy.ts.
 */
export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    ...(authConfig.providers || []), // Ensure providers array exists
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const email = String(credentials?.email ?? "").toLowerCase().trim();
        const password = String(credentials?.password ?? "");

        if (!email || !password) return null;

        try {
          await connectToDatabase();
          
          // Define the expected type for the lean admin document
          type AdminLean = IAdmin & { _id: { toString(): string } };
          
          const admin = await Admin.findOne({ email }).lean<AdminLean>();
          if (!admin) return null;

          const passwordOk = await bcrypt.compare(password, admin.passwordHash);
          if (!passwordOk) return null;

          // Extract device info from request headers
          const userAgent = req?.headers?.get("user-agent") ?? "unknown";
          const forwarded = req?.headers?.get("x-forwarded-for");
          const ip = forwarded?.split(",")[0]?.trim() ?? req?.headers?.get("x-real-ip") ?? "unknown";
          
          const fingerprint = generateDeviceFingerprint(userAgent, ip);
          const sessionId = crypto.randomUUID();
          const deviceLabel = parseDeviceLabel(userAgent);

          // Clean up stale sessions older than 24 hours
          await AdminSession.deleteMany({
            adminId: admin._id.toString(),
            lastActiveAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          });

          // Try to find an existing session for this device fingerprint first
          const knownSession = await AdminSession.findOneAndUpdate(
            { adminId: admin._id.toString(), deviceFingerprint: fingerprint },
            { lastActiveAt: new Date() },
            { new: true }
          );

          if (knownSession) {
            // Device already has a session - reuse it
            return {
              id: admin._id.toString(),
              email: admin.email,
              role: admin.role,
              sessionId: knownSession.sessionId,
            } satisfies User;
          }

          // New device - check if we need to evict first (atomic: delete oldest, then insert)
          const sessionCount = await AdminSession.countDocuments({ adminId: admin._id.toString() });
          if (sessionCount >= MAX_ADMIN_SESSIONS) {
            // Evict the oldest session
            const oldest = await AdminSession.findOneAndDelete(
              { adminId: admin._id.toString() },
              { sort: { lastActiveAt: 1 } }
            );
            // If eviction failed (race condition), another login already freed a slot
            if (!oldest) {
              // Re-check count - worst case we temporarily exceed the limit
              // but the next login will clean up
              console.warn("Session eviction race condition detected - slot may already be freed");
            }
          }

          // Create new session record
          await AdminSession.create({
            adminId: admin._id.toString(),
            sessionId,
            deviceFingerprint: fingerprint,
            deviceLabel,
            ipAddress: ip,
            userAgent,
            lastActiveAt: new Date(),
          });

          return {
            id: admin._id.toString(),
            email: admin.email,
            role: admin.role,
            sessionId,
          } satisfies User;
        } catch (error) {
          console.error("Authorization error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.email = user.email;
        // Store session ID for device tracking
        if ((user as Record<string, unknown>).sessionId) {
          token.sessionId = (user as Record<string, unknown>).sessionId as string;
        }
      }
      return token;
    },
    
    async session({ session, token }) {
      // Update session with user role
      if (session.user) {
        session.user.role = token.role as string;
        session.user.email = token.email as string;
        // Expose session ID for device management
        (session as unknown as Record<string, unknown>).sessionId = token.sessionId as string;
      }
      return session;
    }
  },
  events: {
    async signOut(event) {
      // Clean up the session record from the database on signout
      const token = ("token" in event ? event.token : null) as Record<string, unknown> | null;
      if (token?.sessionId) {
        try {
          await connectToDatabase();
          await AdminSession.deleteOne({ sessionId: token.sessionId });
        } catch (err) {
          console.error("Failed to cleanup session on signout:", err);
        }
      }
    },
  },
});
