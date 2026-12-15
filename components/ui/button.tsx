import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonStyles = cva(
  "group/btn relative inline-flex select-none items-center justify-center gap-3 whitespace-nowrap rounded-full font-semibold tracking-[-0.015em] transition-[transform,background-color,color,border-color,text-decoration-color] duration-300 ease-[var(--ease-apple)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--color-ice)] text-[var(--color-navy)] hover:bg-[var(--color-ice-light)] hover:-translate-y-0.5",
        secondary:
          "border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--fg-subtle)]",
        ghost:
          "text-[var(--fg)] underline decoration-[var(--line)] decoration-2 underline-offset-[7px] hover:decoration-[var(--fg)]",
        light: "bg-[var(--color-paper)] text-[var(--color-navy)] hover:bg-[var(--color-paper-2)]",
      },
      size: {
        sm: "h-11 px-5 text-[14px]",
        md: "h-12 px-6 text-[15px]",
        lg: "h-14 px-7 text-[16px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonStyles>;

interface ButtonLinkProps extends Variants {
  href: string;
  className?: string;
  children: ReactNode;
  external?: boolean;
}

export function ButtonLink({ href, className, children, external, variant, size }: ButtonLinkProps) {
  const classes = cn(buttonStyles({ variant, size }), className);
  if (external || /^https?:/.test(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={classes}>
        {children}
        <ArrowUpRight />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Variants {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonStyles({ variant, size }), className)} {...props} />
  ),
);
Button.displayName = "Button";

export { buttonStyles };

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="size-[1.15em] transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5">
      <path d="M4 16 16 4M5 4h11v11" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
