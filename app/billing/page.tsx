import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero, Check } from "@/components/page-hero";
import { CheckoutButton } from "@/components/checkout-button";
import { CheckoutNotice } from "@/components/checkout-notice";
import { getContent } from "@/lib/content";

// Unlisted page for existing clients to start paying the monthly plan by card.
export const metadata: Metadata = {
  title: "Monthly plan",
  description: "Set up automatic monthly payments for your ZAG Development maintenance plan.",
  robots: { index: false },
};

export default async function BillingPage() {
  const { pricing, site } = await getContent();
  return (
    <>
      <PageHero
        title="Set up automatic payments for your monthly plan."
        intro="Your first payment is today. After that, Stripe charges the same card automatically each month."
      />
      <section data-tone="light" className="py-24 sm:py-32">
        <div className="container-x">
          <div id="checkout" className="card max-w-3xl scroll-mt-28 p-8 sm:p-12">
            <p className="flex items-baseline gap-2">
              <span className="text-[4.5rem] font-[850] leading-none tracking-[-0.05em] [font-stretch:118%]">
                ${pricing.monthly}
              </span>
              <span className="text-xl font-semibold text-[var(--fg-subtle)]">per month</span>
            </p>
            <ul className="mt-9 grid gap-3.5 sm:grid-cols-2">
              {pricing.monthlyIncluded.map((item) => (
                <li key={item} className="flex gap-2.5 text-[15.5px]">
                  <Check />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-5 border-t border-[var(--line)] pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-sm text-[14.5px] leading-relaxed text-[var(--fg-muted)]">
                Secure checkout by Stripe. To update your card or cancel, email{" "}
                <a className="text-[var(--fg)] underline underline-offset-4" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
                .
              </p>
              <CheckoutButton plan="monthly">Start the monthly plan</CheckoutButton>
            </div>
            <Suspense>
              <CheckoutNotice email={site.email} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
