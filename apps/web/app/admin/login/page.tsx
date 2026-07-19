"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

const inputClass =
  "w-full rounded-md border border-papyrus-dim/30 bg-obsidian-raised px-4 py-2.5 text-papyrus placeholder:text-papyrus-dim/60 focus-visible:border-gold-bright";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);

    // Basic validation
    if (!email || !password) {
      setError("Email and password are required.");
      setBusy(false);
      return;
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      setBusy(false);
      return;
    }

    try {
      // Attempt to sign in with credentials
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false, // Don't redirect automatically
      });

      if (result?.error) {
        // Check if it's a network error
        if (result.error.includes("Network")) {
          setError("Network error occurred. Please check your connection and try again.");
        } else {
          setError("Incorrect email or password.");
        }
        return;
      }

      if (result?.ok) {
        // Successful sign in - redirect to admin dashboard
        router.push("/admin");
        router.refresh();
      } else {
        setError("Sign in failed. Please try again.");
      }
    } catch (err) {
      console.error("Sign in error:", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm px-6 py-24">
      <h1 className="font-display text-2xl font-bold text-papyrus">Admin sign in</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        <div>
          <label htmlFor="email" className="block text-sm text-papyrus-dim">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoFocus
            className={`${inputClass} mt-1.5`}
            value={email}
            onChange={(e) => setEmail(e.target.value.trim())}
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm text-papyrus-dim">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            className={`${inputClass} mt-1.5`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-carnelian">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}