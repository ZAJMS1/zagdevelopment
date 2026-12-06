import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Check } from "@/components/page-hero";
import { Reveal, WordsReveal } from "@/components/reveal";
import { PaymentTimeline } from "@/components/payment-timeline";
import { Faq } from "@/components/faq";
import { ButtonLink } from "@/components/ui/button";
import { Cta } from "@/components/cta";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { pricing } = await getContent();
  return {
    title: "Pricing",
    description: `ZAG Development websites cost $${pricing.setup} to build and $${pricing.monthly} a month to host and maintain. Pricing is negotiable.`,
  };
}

export default async function PricingPage() {
  const { pricing, pricingPage, site, home } = await getContent();

  return (
    <>
      <PageHero title={pricingPage.title} intro={pricingPage.intro} />

      <section data-tone="light" className="py-24 sm:py-32">
        <div className="container-x">
          <Reveal>
            <div className="card overflow-hidden">
              <div className="grid lg:grid-cols-[1.1fr_1fr]">
                <div className="p-8 sm:p-12">
                  <h2 className="text-[15px] font-semibold text-[var(--fg-muted)]">The standard website</h2>
                  <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-2">
                    <span className="text-[clamp(4rem,9vw,7rem)] font-[850] leading-[0.85] tracking-[-0.05em] [font-stretch:118%]">
                      ${pricing.setup.toLocaleString("en-US")}
                    </span>
                    <span className="pb-2 text-[17px] text-[var(--fg-muted)]">one-time setup</span>
                  </div>
                  <p className="mt-5 text-[22px] font-semibold tracking-[-0.01em]">
                    + ${pricing.monthly}
                    <span className="font-normal text-[var(--fg-muted)]"> a month after launch</span>
                  </p>
                  <p className="mt-6 max-w-[44ch] text-[15.5px] leading-relaxed text-[var(--fg-muted)]">{pricing.note}</p>
                </div>
                <div className="border-t border-[var(--line)] bg-[var(--surface-2)]/50 p-8 sm:p-12 lg:border-l lg:border-t-0">
                  <h3 className="text-[15px] font-semibold text-[var(--fg-muted)]">What the setup includes</h3>
                  <ul className="mt-6 space-y-3.5">
                    {pricing.included.map((item) => (
                      <li key={item} className="flex gap-2.5 text-[15.5px]">
                        <Check />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="border-t border-[var(--line)] p-8 sm:p-12">
                <h2 className="title">This is how and when you pay.</h2>
                <div className="mt-8">
                  <PaymentTimeline pricing={pricing} email={site.email} />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section data-tone="dark" className="relative overflow-hidden py-24 sm:py-32">
        <div className="container-x">
          <WordsReveal text={pricingPage.monthlyTitle} className="display-lg max-w-[20ch] text-[var(--fg)]" />
          <div className="mt-14 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {pricing.monthlyIncluded.map((m, i) => (
              <Reveal key={m} delay={(i % 3) * 0.06}>
                <p className="flex gap-3 py-3 text-[16px]">
                  <Check className="!text-[var(--fg)]" />
                  {m}
                </p>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-[15px] text-[var(--fg-muted)]">
            Already a ZAG client?{" "}
            <Link href="/billing" className="text-[var(--fg)] underline decoration-white/30 underline-offset-4 hover:decoration-white">
              Set up automatic monthly payments
            </Link>
            .
          </p>
        </div>
      </section>

      <section data-tone="light" className="bg-[var(--surface)] py-24 sm:py-32">
        <div className="container-x">
          <WordsReveal text={pricingPage.customTitle} className="display-lg max-w-[20ch]" />
          <div className="mt-14 grid gap-x-16 gap-y-10 lg:grid-cols-2">
            {pricingPage.customCards.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.08} className="h-full">
                <div>
                  <h3 className="title">{c.title}</h3>
                  <p className="mt-3 max-w-[50ch] text-[15.5px] leading-relaxed text-[var(--fg-muted)]">{c.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <ButtonLink href="/contact" variant="ghost" className="mt-10 px-0">
            Ask us for a custom quote
          </ButtonLink>
        </div>
      </section>

      <section data-tone="light" className="py-24 sm:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <WordsReveal text={pricingPage.faqTitle} className="display-md max-w-[16ch]" />
          <Reveal>
            <Faq items={pricingPage.faqs} />
          </Reveal>
        </div>
      </section>

      <Cta title={home.ctaTitle} body={home.ctaBody} />
    </>
  );
}
