import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { getStripe } from "@/lib/stripe";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Payment received",
  robots: { index: false },
};

async function getCompletedSession(sessionId: string | undefined) {
  if (!sessionId || !sessionId.startsWith("cs_")) return null;
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    return session.status === "complete" ? session : null;
  } catch {
    return null;
  }
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { session_id } = await searchParams;
  const { site, pricing } = await getContent();
  const session = await getCompletedSession(
    typeof session_id === "string" ? session_id : undefined,
  );

  if (!session) {
    return (
      <PageHero title="We couldn't find that payment.">
        <p className="lede mt-8 max-w-[56ch]">
          If you were charged, you&apos;ll get a receipt from Stripe by email and
          we&apos;ll be in touch. Otherwise, email us at{" "}
          <a className="text-[var(--fg)] underline underline-offset-4" href={`mailto:${site.email}`}>
            {site.email}
          </a>{" "}
          and we&apos;ll sort it out.
        </p>
        <div className="mt-10">
          <ButtonLink href="/pricing" variant="light">
            Back to pricing
          </ButtonLink>
        </div>
      </PageHero>
    );
  }

  const amount = ((session.amount_total ?? 0) / 100).toLocaleString("en-US", {
    style: "currency",
    currency: (session.currency ?? "usd").toUpperCase(),
  });
  const email = session.customer_details?.email;
  const paid = session.payment_status === "paid";

  if (session.mode === "subscription") {
    return (
      <PageHero title="Your monthly plan is active and you're all set.">
        <div className="lede mt-8 max-w-[56ch] space-y-4">
          <p className="text-[var(--fg)]">Your {amount} a month maintenance plan is active.</p>
          <p>
            Your card will be charged automatically each month, starting
            today. Need to update your card or cancel? Just email{" "}
            <a className="text-[var(--fg)] underline underline-offset-4" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            .
          </p>
        </div>
        <div className="mt-10">
          <ButtonLink href="/">
            Back to home
          </ButtonLink>
        </div>
      </PageHero>
    );
  }

  return (
    <PageHero title="Your deposit is in and your project is on our schedule.">
      <div className="lede mt-8 max-w-[56ch] space-y-4">
        <p className="text-[var(--fg)]">
          {paid
            ? <>Your {amount} deposit went through.</>
            : <>Your {amount} deposit is processing. Bank payments can take a few business days to clear.</>}
        </p>
        <p>
          {email && paid ? <>Stripe will email your receipt to {email}. </> : null}
          We&apos;ll reach out within one business day ({site.hoursShort}) to
          set up your kickoff call. The remaining balance is due at launch,
          and the ${pricing.monthly} monthly plan starts the month after.
        </p>
      </div>
      <div className="mt-10">
        <ButtonLink href="/process">
          See what happens next
        </ButtonLink>
      </div>
    </PageHero>
  );
}
