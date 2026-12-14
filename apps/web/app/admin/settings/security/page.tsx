"use client";

import { useState, useEffect } from "react";
import { ColorPicker } from "@/components/color-picker";

interface DeviceSession {
  sessionId: string;
  deviceLabel: string;
  ipAddress: string;
  lastActiveAt: string;
  createdAt: string;
  isCurrent: boolean;
}

export default function SecuritySettingsPage() {
  const [sessions, setSessions] = useState<DeviceSession[]>([]);
  const [maxSessions, setMaxSessions] = useState(2);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);

  const fetchSessions = async () => {
    try {
      const res = await fetch("/api/admin/sessions");
      if (!res.ok) throw new Error("Failed to fetch sessions");
      const data = await res.json();
      setSessions(data.sessions);
      setMaxSessions(data.maxSessions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/sessions");
        if (!res.ok) throw new Error("Failed to fetch sessions");
        const data = await res.json();
        if (cancelled) return;
        setSessions(data.sessions);
        setMaxSessions(data.maxSessions);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load sessions",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const revokeSession = async (sessionId: string) => {
    setRevoking(sessionId);
    try {
      const res = await fetch("/api/admin/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to revoke session");
      }
      fetchSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke session");
    } finally {
      setRevoking(null);
    }
  };

  const revokeAllOthers = async () => {
    const confirmed = window.confirm(
      "This will sign out all other devices. Are you sure?",
    );
    if (!confirmed) return;

    setRevoking("all");
    try {
      const res = await fetch("/api/admin/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to revoke sessions");
      }
      fetchSessions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to revoke sessions",
      );
    } finally {
      setRevoking(null);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-bold text-papyrus">
        Appearance
      </h1>
      <p className="mt-2 text-sm text-papyrus-dim">
        Customize how the site looks in light mode
      </p>

      <div className="mt-8">
        <ColorPicker />
      </div>

      <div className="mt-8 rounded-md border border-papyrus-dim/20 p-6">
        <p className="text-sm text-papyrus-dim">Authentication</p>
        <p className="mt-2 text-sm text-papyrus-dim">
          Your account is secured with email and password authentication.
        </p>
      </div>

      {/* Device Sessions Section */}
      <div className="mt-8 rounded-md border border-papyrus-dim/20 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-papyrus">
              Active Devices
            </h2>
            <p className="mt-1 text-xs text-papyrus-dim">
              {sessions.length} of {maxSessions} slots used
            </p>
          </div>
          {sessions.length > 1 && (
            <button
              onClick={revokeAllOthers}
              disabled={revoking === "all"}
              className="rounded bg-papyrus/10 px-3 py-1.5 text-xs font-medium text-papyrus hover:bg-papyrus/20 disabled:opacity-50"
            >
              {revoking === "all" ? "Revoking..." : "Revoke All Others"}
            </button>
          )}
        </div>

        {error && (
          <div className="mt-4 rounded bg-red-500/10 p-3 text-xs text-red-400">
            {error}
            <button
              onClick={() => setError(null)}
              className="ml-2 underline hover:no-underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="mt-4 text-center text-xs text-papyrus-dim">
            Loading devices...
          </div>
        ) : sessions.length === 0 ? (
          <div className="mt-4 text-center text-xs text-papyrus-dim">
            No active sessions found
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {sessions.map((s) => (
              <div
                key={s.sessionId}
                className="flex items-center justify-between rounded bg-papyrus/5 p-3"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-papyrus">
                      {s.deviceLabel}
                    </span>
                    {s.isCurrent && (
                      <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-medium text-green-400">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-papyrus-dim">
                    <span>IP: {s.ipAddress}</span>
                    <span>•</span>
                    <span>Active {formatDate(s.lastActiveAt)}</span>
                  </div>
                </div>
                {!s.isCurrent && (
                  <button
                    onClick={() => revokeSession(s.sessionId)}
                    disabled={revoking === s.sessionId}
                    className="rounded px-2 py-1 text-[11px] text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                  >
                    {revoking === s.sessionId ? "Revoking..." : "Revoke"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <p className="mt-4 text-[11px] text-papyrus-dim">
          You can have up to {maxSessions} active devices. When a new device
          logs in and the limit is reached, the oldest session is automatically
          revoked.
        </p>
      </div>
    </div>
  );
}
