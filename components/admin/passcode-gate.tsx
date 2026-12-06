"use client";

import { useState, type FormEvent } from "react";
import { motion, useAnimationControls } from "motion/react";
import { ZagMark } from "@/components/zag-mark";

export function PasscodeGate({ setupError }: { setupError: string | null }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(setupError);
  const [busy, setBusy] = useState(false);
  const shake = useAnimationControls();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: password }),
      });
      if (res.ok) {
        window.location.reload();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Sign-in failed. Try again.");
      setPassword("");
      void shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.45 } });
    } catch {
      setError("Network error. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <main data-tone="dark" className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <motion.div
        initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[400px] text-center"
      >
        <ZagMark className="mx-auto h-10 w-auto" />
        <h1 className="mt-8 text-[1.75rem] font-[780] leading-tight tracking-[-0.03em] text-[var(--fg)] [font-stretch:112%]">
          Sign in to edit the ZAG website.
        </h1>
        <p className="mt-3 text-[15px] text-[var(--fg-muted)]">This area is for the ZAG Development team.</p>

        <motion.form animate={shake} onSubmit={submit} className="mt-10">
          <label htmlFor="password" className="sr-only">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              disabled={Boolean(setupError)}
              className="h-14 w-full rounded-full border border-white/10 bg-white/[0.06] pl-6 pr-16 text-[16px] text-[var(--fg)] placeholder:text-[var(--fg)]/35 transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:outline-none focus:ring-4 focus:ring-[var(--brand)]/25 disabled:opacity-50"
            />
            <button
              type="submit"
              aria-label="Sign in"
              disabled={busy || !password}
              className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-copper)] text-[var(--color-navy)] transition-opacity disabled:opacity-40"
            >
              {busy ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-navy)]/30 border-t-[var(--color-navy)]" />
              ) : (
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
                  <path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
        </motion.form>

        <p role="alert" className="mt-5 min-h-[44px] text-[14px] leading-snug text-[var(--accent-ink)]">
          {error}
        </p>
      </motion.div>
    </main>
  );
}
