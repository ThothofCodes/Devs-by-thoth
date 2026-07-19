import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import * as bcrypt from "bcryptjs";
import authConfig from "@/lib/auth.config";
import { connectToDatabase } from "@/lib/db";
import { Admin } from "@/lib/models/admin";
import type { IAdmin } from "@/lib/models/admin";

// Define types for the user and token
type User = {
  id: string;
  email: string;
  role: string;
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
      async authorize(credentials) {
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

          return {
            id: admin._id.toString(),
            email: admin.email,
            role: admin.role,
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
        // Explicit on purpose -- don't rely on next-auth's default
        // user->token field copying for something this load-bearing.
        // "Does the framework auto-populate this" is exactly the kind
        // of beta-API detail not worth trusting implicitly.
        token.email = user.email;
      }

      return token;
    },
    
    async session({ session, token }) {
      // Update session with user role
      if (session.user) {
        session.user.role = token.role as string;
        session.user.email = token.email as string;
      }
      return session;
    }
  },
});
