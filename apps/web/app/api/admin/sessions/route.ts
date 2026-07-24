import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { AdminSession, MAX_ADMIN_SESSIONS } from "@/lib/models/admin-session";

/**
 * GET /api/admin/sessions - List all active admin sessions
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    
    const sessions = await AdminSession.find({ adminId: session.user.id })
      .sort({ lastActiveAt: -1 })
      .lean();

    // Mark which session is the current one
    const currentSessionId = (session as unknown as Record<string, unknown>).sessionId as string;
    
    return NextResponse.json({
      sessions: sessions.map((s) => ({
        sessionId: s.sessionId,
        deviceLabel: s.deviceLabel,
        ipAddress: s.ipAddress,
        lastActiveAt: s.lastActiveAt,
        createdAt: s.createdAt,
        isCurrent: s.sessionId === currentSessionId,
      })),
      maxSessions: MAX_ADMIN_SESSIONS,
    });
  } catch (error) {
    console.error("Error fetching sessions:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/sessions - Revoke a specific session
 * Body: { sessionId: string } or { all: true } to revoke all except current
 */
export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    
    const body = await request.json();
    const currentSessionId = (session as unknown as Record<string, unknown>).sessionId as string;
    
    if (body.all) {
      // Revoke all sessions except the current one
      const result = await AdminSession.deleteMany({
        adminId: session.user.id,
        sessionId: { $ne: currentSessionId },
      });
      
      return NextResponse.json({
        message: `Revoked ${result.deletedCount} session(s)`,
        deletedCount: result.deletedCount,
      });
    }
    
    if (!body.sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }
    
    // Prevent revoking the current session
    if (body.sessionId === currentSessionId) {
      return NextResponse.json(
        { error: "Cannot revoke your current session. Use sign out instead." },
        { status: 400 }
      );
    }
    
    const result = await AdminSession.deleteOne({
      adminId: session.user.id,
      sessionId: body.sessionId,
    });
    
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }
    
    return NextResponse.json({ message: "Session revoked" });
  } catch (error) {
    console.error("Error revoking session:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
