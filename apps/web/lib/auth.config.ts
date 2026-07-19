import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [], // Initialize with empty array for Next.js 16 compatibility
  session: { 
    strategy: "jwt" as const, // Use JWT strategy for session management
    maxAge: 30 * 24 * 60 * 60 // Session expires after 30 days
  },
  pages: { 
    signIn: "/admin/login" // Custom login page path
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.email = user.email;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.email = token.email as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

export default authConfig; // Export config as default export
