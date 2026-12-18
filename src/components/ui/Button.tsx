import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ArrowUpRight } from "./Icons";

type Variant = "primary" | "light" | "ink" | "outline" | "outline-light";
type Size = "md" | "lg";

const base =
  "btn group/btn inline-flex shrink-0 items-center justify-between gap-5 whitespace-nowrap wide font-semibold uppercase tracking-[0.06em] transition-colors duration-500 ease-expo disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-electric text-white [--btn-fill:var(--color-ink)]",
  light: "bg-white text-ink hover:text-white focus-visible:text-white [--btn-fill:var(--color-electric)]",
  ink: "bg-ink text-white [--btn-fill:var(--color-electric)]",
  outline:
    "text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_28%,transparent)] hover:text-white focus-visible:text-white [--btn-fill:var(--color-ink)]",
  "outline-light":
    "text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35)] hover:text-ink focus-visible:text-ink [--btn-fill:#fff]",
};

const sizes: Record<Size, string> = {
  md: "h-12 px-5 text-[0.72rem]",
  lg: "h-14 px-6 text-[0.78rem] sm:h-[3.75rem] sm:px-7",
};

interface SharedProps {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

function Inner({ children, arrow }: { children: ReactNode; arrow: boolean }) {
  return (
    <>
      <span>{children}</span>
      {arrow ? <ArrowUpRight size={15} className="btn-arrow" /> : null}
    </>
  );
}

type ButtonLinkProps = SharedProps & Omit<ComponentProps<typeof Link>, "className" | "children">;

/** Internal navigation styled as a button. */
export function ButtonLink({ variant = "primary", size = "md", arrow = true, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], className)} {...props}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
}

type ButtonAnchorProps = SharedProps & Omit<ComponentProps<"a">, "className" | "children">;

/** External link (Messenger, phone, maps) styled as a button. */
export function ButtonAnchor({ variant = "primary", size = "md", arrow = true, className, children, ...props }: ButtonAnchorProps) {
  const external = typeof props.href === "string" && /^https?:/.test(props.href);
  return (
    <a
      className={cn(base, variants[variant], sizes[size], className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      <Inner arrow={arrow}>{children}</Inner>
    </a>
  );
}

type ButtonProps = SharedProps & Omit<ComponentProps<"button">, "className" | "children">;

export function Button({ variant = "primary", size = "md", arrow = false, className, children, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...props}>
      <Inner arrow={arrow}>{children}</Inner>
    </button>
  );
}
