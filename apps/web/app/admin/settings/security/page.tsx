"use client";

import { ColorPicker } from "@/components/color-picker";

export default function SecuritySettingsPage() {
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
    </div>
  );
}
