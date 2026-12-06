import { CountUp } from "@/components/count-up";
import { Check } from "@/components/page-hero";
import { ButtonLink } from "@/components/ui/button";
import type { PricingContent } from "@/lib/content/types";

const PRICE = "block text-[clamp(4rem,9vw,7.5rem)] font-[850] leading-[0.85] tracking-[-0.05em] [font-stretch:118%]";

function Half({
  price,
  suffix,
  when,
  items,
  muted,
}: {
  price: number;
  suffix?: string;
  when: string;
  items: string[];
  muted?: boolean;
}) {
  return (
    <div className="px-7 py-10 sm:px-12 sm:py-14">
      <span className="flex items-baseline gap-2">
        <CountUp value={price} prefix="$" className={muted ? `${PRICE} text-[var(--fg-muted)]` : PRICE} />
        {suffix && <span className="text-2xl font-semibold text-[var(--fg-subtle)]">{suffix}</span>}
      </span>
      <p className="mt-5 text-[17px] font-medium">{when}</p>
      <ul className="mt-8 space-y-3 text-[15.5px] text-[var(--fg-muted)]">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <Check className="!text-[var(--fg-subtle)]" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The price on the home page: a centered heading, then one panel split into
 * the build and the monthly plan, joined by a plus. Each half lists the first
 * few things it covers; the pricing page has the full list.
 */
export function PriceBand({ pricing }: { pricing: PricingContent }) {
  return (
    <section data-tone="dark" className="relative overflow-hidden py-28 sm:py-36">
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="display-md mx-auto max-w-[22ch]">Our price is one flat number, written down before we start.</h2>
          <p className="mx-auto mt-6 max-w-[50ch] text-[17px] leading-relaxed text-[var(--fg-muted)]">{pricing.note}</p>
        </div>

        <div className="relative mx-auto mt-16 grid max-w-5xl overflow-hidden rounded-[36px] bg-[var(--surface)] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.55)] md:grid-cols-2">
          <Half price={pricing.setup} when="Once, to design and build your website." items={pricing.included.slice(0, 4)} />
          <div className="border-t border-[var(--line)] md:border-l md:border-t-0">
            <Half
              price={pricing.monthly}
              suffix="/mo"
              when="After launch, for hosting, updates, and edits."
              items={pricing.monthlyIncluded.slice(0, 4)}
              muted
            />
          </div>
          {/* The plus that joins the two halves, sitting on the divider. */}
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-navy)] text-2xl font-semibold text-[var(--fg-muted)] ring-1 ring-[var(--line)] md:flex"
          >
            +
          </span>
        </div>

        <div className="mt-12 flex justify-center">
          <ButtonLink href="/pricing" variant="light">
            See everything included
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
