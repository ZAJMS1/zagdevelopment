import { Reveal, WordsReveal } from "@/components/reveal";
import { ButtonLink } from "@/components/ui/button";
import { ZagMark } from "@/components/zag-mark";

/** Closing call to action shared by every page. */
export function Cta({
  title,
  body,
  label = "Start your project",
  href = "/contact",
}: {
  title: string;
  body?: string;
  label?: string;
  href?: string;
}) {
  return (
    <section data-tone="light" className="relative py-28 sm:py-40">
      <div className="container-x flex flex-col items-center text-center">
        <Reveal>
          <ZagMark className="h-9 w-auto" />
        </Reveal>
        <WordsReveal text={title} className="display-lg mt-10 max-w-[22ch]" />
        {body && (
          <Reveal delay={0.15}>
            <p className="lede mx-auto mt-6 max-w-[50ch]">{body}</p>
          </Reveal>
        )}
        <Reveal delay={0.25}>
          <ButtonLink href={href} size="lg" className="mt-10 bg-[var(--color-navy)] text-[var(--color-snow)] hover:bg-[var(--color-blue)]">
            {label}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
