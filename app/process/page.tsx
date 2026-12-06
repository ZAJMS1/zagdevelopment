import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProcessTimeline } from "@/components/process-timeline";
import { Cta } from "@/components/cta";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Process",
  description: "How ZAG Development takes a website from your first email to launch in four steps.",
};

export default async function ProcessPage() {
  const { process, home } = await getContent();
  return (
    <>
      <PageHero title={process.title} intro={process.intro} />
      <section data-tone="light" className="py-24 sm:py-36">
        <div className="container-x">
          <ProcessTimeline steps={process.steps} />
        </div>
      </section>
      <Cta title={home.ctaTitle} body={home.ctaBody} label="Book a free consultation" />
    </>
  );
}
