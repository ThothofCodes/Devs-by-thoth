import { NextResponse } from "next/server";
import * as bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { Admin } from "@/lib/models/admin";
import type { IAdmin } from "@/lib/models/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

/**
 * Read-only, side-effect-free password check used purely to sequence
 * the two-step login UI (see app/admin/login/page.tsx): it tells the
 * client whether to show the authenticator-code field next. It does
 * NOT create a session -- only the real signIn() call does that
 * (see lib/auth.ts).
 *
 * This simply validates credentials.
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const allowed = checkRateLimit(`admin-precheck:${ip}`, 10, 10 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many attempts — please try again shortly." },
        { status: 429 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
    }

    // Validate and sanitize inputs
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { email: rawEmail, password: rawPassword } = body as Record<string, unknown>;
    
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    const password = typeof rawPassword === 'string' ? rawPassword : '';

    // More stringent validation
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required." }, { status: 400 });
    }

    // Basic email format validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email format." }, { status: 400 });
    }

    // Basic password validation
    if (password.length < 1 || password.length > 128) {
      return NextResponse.json({ error: "Invalid password length." }, { status: 400 });
    }

    try {
      await connectToDatabase();
      
      type AdminLean = IAdmin & { _id: { toString(): string } };
      
      const admin = await Admin.findOne({ email }).lean<AdminLean>();
      
      // Deliberately the same shape whether the account doesn't exist or
      // the password is wrong -- this must not leak which accounts exist.
      if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
        return NextResponse.json({ ok: false });
      }

      return NextResponse.json({ ok: true });
    } catch (error) {
      console.error('Error in admin precheck:', error);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  } catch (error) {
    console.error('Unexpected error in admin precheck:', error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
