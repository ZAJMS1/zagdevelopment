import Link from "next/link";
import { ZagMark } from "@/components/zag-mark";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="ZAG Development home"
      className={cn("group inline-flex min-h-11 items-center gap-2.5", className)}
    >
      <ZagMark className="h-6 w-auto transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:rotate-[-6deg] group-hover:scale-110 sm:h-7" />
      <span className="flex flex-col gap-1 leading-none">
        <span className="text-[20px] font-[850] tracking-[0.035em] [font-stretch:125%]">ZAG</span>
        <span className="text-[8px] font-medium uppercase tracking-[0.13em] text-[var(--fg-muted)]">
          Development
        </span>
      </span>
    </Link>
  );
}
