"use client";

import { useSearchParams } from "next/navigation";

// Shown when /api/checkout redirects back with ?checkout=error.
export function CheckoutNotice({ email }: { email: string }) {
  const status = useSearchParams().get("checkout");
  if (status !== "error") return null;

  return (
    <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-[var(--fg-muted)]">
      <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
      Checkout couldn&apos;t start right now. Please try again in a minute, or email {email}.
    </p>
  );
}
