import { ButtonLink } from "@/components/ui/button";
import { ZagMark } from "@/components/zag-mark";

export default function NotFound() {
  return (
    <section data-tone="dark" className="relative flex min-h-[100svh] items-center overflow-hidden">
      <div className="container-x flex flex-col items-center py-40 text-center">
        <ZagMark className="h-12 w-auto opacity-90" />
        <h1 className="display-lg mt-10 max-w-[18ch] text-[var(--fg)]">We couldn&apos;t find the page you were looking for.</h1>
        <p className="lede mt-6 max-w-[44ch]">It may have moved, or the link might have a typo in it.</p>
        <ButtonLink href="/" size="lg" className="mt-10">
          Go to the home page
        </ButtonLink>
      </div>
    </section>
  );
}
