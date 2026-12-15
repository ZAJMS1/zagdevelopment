import { Hero } from "@/components/home/hero";
import { Showcase } from "@/components/home/showcase";
import { Offer } from "@/components/home/offer";
import { PriceBand } from "@/components/home/price-band";
import { Cta } from "@/components/cta";
import { getContent } from "@/lib/content";

export default async function HomePage() {
  const { home, pricing, site } = await getContent();
  return (
    <>
      <Hero home={home} availability={site.availability} location={site.location} />
      <Showcase title={home.showcaseTitle} steps={home.showcaseSteps} />
      <Offer title={home.offerTitle} intro={home.offerIntro} points={home.offerPoints} />
      <PriceBand pricing={pricing} />
      <Cta title={home.ctaTitle} body={home.ctaBody} label={home.ctaButton.label} href={home.ctaButton.href} />
    </>
  );
}
