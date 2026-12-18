import { cn } from "@/lib/cn";

/**
 * Typeset stand-in for the MSpeed lock-up: a ringed "M" followed by a wide,
 * forward-leaning "SPEED". It follows the structure of the studio's own mark
 * and should be replaced with the official vector artwork when it is supplied.
 */
export function Logo({ className, descriptor = false }: { className?: string; descriptor?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.42em] leading-none", className)}>
      <span
        aria-hidden="true"
        className="grid size-[1.9em] place-items-center rounded-full border-[0.11em] border-current"
      >
        <span className="translate-y-[0.02em] text-[1.06em] font-extrabold tracking-[-0.04em]">M</span>
      </span>
      <span className="flex flex-col gap-[0.3em]">
        <span aria-hidden="true" className="slant text-[1.32em] font-extrabold uppercase tracking-[-0.03em]">
          Speed
        </span>
        {descriptor ? (
          <span aria-hidden="true" className="wide text-[0.36em] font-medium uppercase tracking-[0.2em] opacity-80">
            Professional Auto Detailing
          </span>
        ) : null}
      </span>
      <span className="sr-only">MSpeed</span>
    </span>
  );
}
