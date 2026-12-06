import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const fieldStyles =
  "block w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5 text-[16px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] transition-[border-color,box-shadow] duration-300 focus:border-[var(--brand)] focus:outline-none focus:ring-4 focus:ring-[var(--brand)]/15 disabled:opacity-50";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(fieldStyles, className)} {...props} />,
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(fieldStyles, "min-h-[150px] resize-y leading-relaxed", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        fieldStyles,
        "appearance-none bg-[url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M4 6l4 4 4-4' fill='none' stroke='%237a8394' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/></svg>\")] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-11",
        className,
      )}
      {...props}
    />
  ),
);
Select.displayName = "Select";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-2 block text-[14px] font-semibold text-[var(--fg)]", className)} {...props} />;
}
