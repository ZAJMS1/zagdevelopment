import { Suspense } from "react";
import { CheckoutButton } from "@/components/checkout-button";
import { CheckoutNotice } from "@/components/checkout-notice";
import { cn } from "@/lib/cn";
import type { PricingContent } from "@/lib/content/types";

export function PaymentTimeline({ pricing, email }: { pricing: PricingContent; email: string }) {
  const steps = [
    { when: "Today", amount: `$${pricing.deposit}`, what: "A deposit that reserves your build slot." },
    {
      when: "At launch",
      amount: `$${pricing.setup - pricing.deposit}`,
      what: "The rest of the setup fee, once you've approved the finished site.",
    },
    { when: "Every month after", amount: `$${pricing.monthly}/mo`, what: "Hosting, updates, and support. Cancel anytime." },
  ];

  return (
    <div id="checkout" className="scroll-mt-28">
      <ol className="grid gap-8 sm:grid-cols-3 sm:gap-0">
        {steps.map((step, i) => (
          <li key={step.when} className="sm:pr-8">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "block h-3 w-3 rounded-full",
                  i === 0 ? "bg-[var(--brand)]" : "border-2 border-[var(--line)]",
                )}
              />
              {i < steps.length - 1 && <span aria-hidden className="hidden h-px flex-1 bg-[var(--line)] sm:block" />}
            </div>
            <p className="mt-5 text-[13px] text-[var(--fg-subtle)]">{step.when}</p>
            <p
              className={cn(
                "mt-1 text-[2rem] font-[800] tracking-[-0.03em] [font-stretch:112%]",
                i === 0 ? "text-[var(--fg)]" : "text-[var(--fg-muted)]",
              )}
            >
              {step.amount}
            </p>
            <p className="mt-1.5 max-w-[28ch] text-[14.5px] leading-relaxed text-[var(--fg-muted)]">{step.what}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-col gap-5 rounded-[22px] bg-[var(--surface-2)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <p className="max-w-lg text-[14.5px] leading-relaxed text-[var(--fg-muted)]">
          Ready at the standard price? Pay today&apos;s deposit through Stripe&apos;s secure checkout. Your
          card details go straight to Stripe and never touch our servers.
        </p>
        <CheckoutButton plan="deposit">Pay the ${pricing.deposit} deposit</CheckoutButton>
      </div>

      <Suspense>
        <CheckoutNotice email={email} />
      </Suspense>
    </div>
  );
}
