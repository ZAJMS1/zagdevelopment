import Link from "next/link";
import { ZagMark } from "@/components/zag-mark";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="ZAG Development home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <ZagMark className="h-[18px] w-auto transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-110" />
      <span className="flex items-baseline gap-1.5 leading-none">
        <span className="text-[17px] font-[850] tracking-[-0.02em] [font-stretch:125%]">ZAG</span>
        <span className="hidden text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[var(--fg-subtle)] [font-stretch:125%] sm:inline">
          Development
        </span>
      </span>
    </Link>
  );
}
