import NextAuth from "next-auth";

// Lightweight auth instance for middleware - avoids importing heavy dependencies
const { auth } = NextAuth({
  providers: [], // Required to prevent "Cannot read properties of undefined (reading 'map')" error
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
});

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isLoginPage = pathname === "/admin/login";

  if (!session) {
    if (isLoginPage) return undefined; // Allow access to login page
    // Redirect to login for protected routes
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return Response.redirect(url);
  }

  // If logged in, allow access to admin routes except login
  if (isLoginPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin";
    return Response.redirect(url);
  }

  return undefined; // Continue to the requested page
});

export const config = {
  matcher: ["/admin/:path*"],
};