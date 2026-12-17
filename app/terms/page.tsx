import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms for using the ZAG Development website and for working with us on a website project.",
};

/** Flat fee to keep the design and code after canceling the monthly plan. */
const BUYOUT = 300;

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default async function TermsPage() {
  const { site, pricing } = await getContent();
  const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;

  return (
    <LegalPage
      document="terms"
      updated="December 5, 2026"
      intro="These terms explain what you can expect from us and what we ask of you. If we give you a written quote or agreement for a project, that document comes first wherever the two differ."
    >
      <LegalSection title="Using this website">
        <p>
          You&apos;re welcome to browse this site and contact us. Please don&apos;t use it to send spam,
          try to break into it, or copy our designs or writing and present them as your own.
        </p>
        <p>
          The text, design, and code of this site belong to {site.name}. The client websites shown on
          our work page belong to those businesses, along with their names and logos.
        </p>
      </LegalSection>

      <LegalSection title="How a project starts">
        <p>
          The first conversation is free. After it, we send a written quote with a fixed price and a
          timeline. Work begins once you approve the quote and pay the deposit.
        </p>
      </LegalSection>

      <LegalSection title="Prices and payments">
        <p>
          Unless your quote says otherwise, a standard website costs {usd(pricing.setup)} to build and{" "}
          {usd(pricing.monthly)} a month after launch.
        </p>
        <ul>
          <li>Half of the setup fee is paid as a deposit before we start, and the other half at launch.</li>
          <li>
            The monthly plan is billed through Stripe on the 1st of each month. The first charge is on
            the 1st after your site goes live.
          </li>
          <li>Anything outside the standard scope, like extra pages or an online store, is priced in writing before we do it.</li>
        </ul>
      </LegalSection>

      <LegalSection title="What the monthly plan covers" label="Monthly coverage">
        <p>The monthly plan includes:</p>
        <ul>
          {pricing.monthlyIncluded.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>Bigger changes, like new pages or a redesign, are quoted separately.</p>
      </LegalSection>

      <LegalSection title="Canceling the monthly plan" label="Cancellation">
        <p>
          Either of us can cancel the monthly plan at any time, with no cancellation fee. To cancel,
          email {mail}.
        </p>
        <p>
          When the plan is canceled, billing stops right away and we take the website down. Your domain
          stays in your name, so you can point it somewhere else whenever you like.
        </p>
      </LegalSection>

      <LegalSection title="Who owns what">
        <p>
          Your domain is registered in your name, and the text, photos, and logo you give us stay
          yours. The design and the code we write for your site belong to {site.name}{" "}while you&apos;re
          on the monthly plan.
        </p>
      </LegalSection>

      <LegalSection title="Keeping your website if you leave" label="Keeping your site">
        <p>
          If you want to cancel the monthly plan but keep your website, you can buy it outright for a
          flat {usd(BUYOUT)} fee at any time. You get full ownership of the design and the Next.js code,
          and you can host it yourself or with anyone you choose. After a buyout, we no longer host,
          update, or support the site.
        </p>
      </LegalSection>

      <LegalSection title="Showing your site in our work" label="Portfolio use">
        <p>
          We may show your finished site on our work page. If you&apos;d rather we didn&apos;t, tell us
          and we&apos;ll remove it.
        </p>
      </LegalSection>

      <LegalSection title="What we need from you" label="Your responsibilities">
        <p>
          A website comes together faster when we have what we need. We ask that you send your text,
          photos, and logo, answer questions about the project, and give feedback on designs. You
          confirm that you have the right to use anything you send us, such as photos and logos.
        </p>
      </LegalSection>

      <LegalSection title="Services we rely on" label="Third-party services">
        <p>
          Your site depends on outside services such as your domain registrar, Vercel for hosting, and
          Stripe for payments. Each has its own terms. We watch your site and fix problems quickly, but
          we can&apos;t control outages on those services.
        </p>
      </LegalSection>

      <LegalSection title="The fine print on this website" label="Website information">
        <p>
          We keep the information on this site accurate, but it&apos;s provided as it is, and prices or
          services can change. Your written quote is what sets the price for your project.
        </p>
      </LegalSection>

      <LegalSection title="Missouri law applies to these terms" label="Governing law">
        <p>These terms are governed by the laws of the State of Missouri.</p>
      </LegalSection>

      <LegalSection title="Changes to these terms" label="Term changes">
        <p>
          If we change these terms, we&apos;ll update this page and the date at the top. Changes don&apos;t
          affect a project that&apos;s already covered by a signed quote or agreement.
        </p>
      </LegalSection>

      <LegalSection title="Questions about these terms" label="Questions">
        <p>Email {mail} and one of us will reply within one business day.</p>
      </LegalSection>
    </LegalPage>
  );
}
