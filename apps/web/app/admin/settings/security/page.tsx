"use client";

export default function SecuritySettingsPage() {
  return (
    <div className="max-w-md">
      <h1 className="font-display text-2xl font-bold text-papyrus">Security</h1>

      <div className="mt-8 rounded-md border border-papyrus-dim/20 p-6">
        <p className="text-sm text-papyrus-dim">Authentication</p>
        <p className="mt-2 text-sm text-papyrus-dim">
          Your account is secured with email and password authentication.
        </p>
      </div>
    </div>
  );
}
