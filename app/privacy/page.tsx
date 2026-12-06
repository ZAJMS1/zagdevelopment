import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What information ZAG Development collects through this website, why we collect it, and what we do with it.",
};

export default async function PrivacyPage() {
  const { site } = await getContent();
  const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;

  return (
    <LegalPage
      title="How we handle the information you share with us."
      intro="This policy covers zagdevelopment.com. We collect as little as we can, we don't track you, and we never sell what you tell us."
    >
      <LegalSection title="Who we are">
        <p>
          {site.name} is a website service based in {site.location}. When this policy says
          &ldquo;we&rdquo; or &ldquo;us,&rdquo; it means {site.name}. You can reach us about anything
          in this policy at {mail}.
        </p>
      </LegalSection>

      <LegalSection title="What we collect when you contact us">
        <p>
          The contact form asks for your name and email address, and lets you add your business name,
          phone number, a rough budget, and a message. When you send it, those details are emailed to
          our team inbox so we can reply. The website itself does not save them in a database.
        </p>
        <p>
          If you email us directly, we receive whatever you choose to include. We use this information
          to answer you, prepare a quote, and work on your project. We don&apos;t add you to a mailing
          list.
        </p>
      </LegalSection>

      <LegalSection title="What we collect when you pay us">
        <p>
          Deposits and monthly plans are paid through Stripe Checkout. Your card or bank details go
          straight to Stripe and never pass through our servers. Stripe tells us your name, email
          address, the amount, and whether the payment went through, so we can match it to your
          project and send you a receipt.
        </p>
        <p>
          Stripe handles that information under its own{" "}
          <a href="https://stripe.com/privacy" target="_blank" rel="noreferrer noopener">
            privacy policy
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="What is recorded automatically">
        <p>
          This site is hosted on Vercel. Like most web hosts, Vercel keeps standard request logs, such
          as IP address, browser type, the page requested, and the time, to keep the site running and
          secure.
        </p>
        <p>
          To stop spam, the contact form remembers your IP address for about one minute to limit how
          many messages can be sent in a row. Sign-ins to our team&apos;s site editor are counted by IP
          address for 15 minutes to block password guessing.
        </p>
        <p>
          We don&apos;t use analytics, advertising pixels, or third-party trackers. Our fonts are served
          from this site, so loading a page doesn&apos;t send a request to Google.
        </p>
      </LegalSection>

      <LegalSection title="Cookies on this site">
        <p>
          Visitors don&apos;t get any cookies from us. The only cookie this site sets is a sign-in cookie
          for our own team when we use the site editor.
        </p>
      </LegalSection>

      <LegalSection title="Who we share information with">
        <p>We never sell or rent your information. We only share it with the services we rely on to run the business:</p>
        <ul>
          <li>Vercel, which hosts the website.</li>
          <li>Stripe, which processes payments.</li>
          <li>Our email provider, which delivers contact form messages and our replies.</li>
        </ul>
        <p>We may also share information if the law requires it.</p>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <p>
          We keep messages and project emails for as long as we&apos;re talking with you or working on
          your site, and for a reasonable time after so we can answer follow-up questions. Payment
          records are kept as long as we need them for taxes and accounting.
        </p>
      </LegalSection>

      <LegalSection title="Your choices">
        <p>
          You can ask us what information we have about you, ask us to correct it, or ask us to delete
          it. Email {mail} and we&apos;ll take care of it. Some payment records may need to be kept for
          tax reasons, and we&apos;ll tell you if that applies.
        </p>
      </LegalSection>

      <LegalSection title="This site is meant for adults">
        <p>
          Our services are for business owners. We don&apos;t knowingly collect information from
          children under 13. If you think a child has sent us information, email us and we&apos;ll
          delete it.
        </p>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <p>
          If we change how we handle information, we&apos;ll update this page and the date at the top.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
