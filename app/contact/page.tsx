import type { Metadata } from "next";
import { Reveal, WordsReveal } from "@/components/reveal";
import { ContactForm } from "@/components/contact-form";
import { InstagramLink } from "@/components/instagram-link";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell ZAG Development about your business. We reply within one business day.",
};

export default async function ContactPage() {
  const { contact, site } = await getContent();

  const facts = [
    { label: "Email", value: site.email, href: `mailto:${site.email}` },
    { label: "Hours", value: `${site.hoursDays}, ${site.hoursTime}` },
    { label: "Based in", value: site.location },
    { label: "Reply time", value: site.replyTime },
  ];

  return (
    <section data-tone="dark" className="relative min-h-screen overflow-hidden pb-24 pt-36 sm:pb-32 sm:pt-44">
      <div className="container-x relative grid gap-16 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <WordsReveal as="h1" immediate delay={0.1} text={contact.title} className="display-lg text-[var(--fg)]" />
          <Reveal delay={0.3}>
            <p className="lede mt-7 max-w-[46ch]">{contact.intro}</p>
          </Reveal>

          <Reveal delay={0.4}>
            <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-[var(--line)] pt-8 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="eyebrow text-[var(--fg-subtle)]">{f.label}</dt>
                  <dd className="mt-2 text-[16px] text-[var(--fg)]">
                    {f.href ? (
                      <a href={f.href} className="underline decoration-white/25 underline-offset-4 transition-colors hover:decoration-white">
                        {f.value}
                      </a>
                    ) : (
                      f.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-5"><InstagramLink /></div>
          </Reveal>

          {contact.prompts.length > 0 && (
            <Reveal delay={0.5}>
              <div className="mt-12">
                <h2 className="title text-[var(--fg)]">{contact.promptsTitle}</h2>
                <ul className="mt-5 space-y-3">
                  {contact.prompts.map((q) => (
                    <li key={q} className="flex gap-3 text-[15.5px] text-[var(--fg-muted)]">
                      <span aria-hidden className="mt-[10px] h-1 w-3 shrink-0 rounded-full bg-[var(--brand)]" />
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}
        </div>

        <Reveal delay={0.2} className="lg:pt-4">
          <div data-tone="light" className="!bg-transparent">
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
