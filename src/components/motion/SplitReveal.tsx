"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

interface SplitRevealProps {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Seconds before the first line moves. */
  delay?: number;
  /** Seconds between lines. */
  stagger?: number;
  /** "scroll" waits for the element to enter the viewport; "load" plays at once. */
  when?: "scroll" | "load";
  id?: string;
}

/**
 * Headline reveal: the text is split into lines after fonts have loaded, each
 * line is masked, and the lines rise into place in sequence. Lines are re-split
 * on resize, and screen readers always get the original, unsplit text.
 */
export function SplitReveal({ as: Tag = "h2", children, className, delay = 0, stagger = 0.09, when = "scroll", id }: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          aria: "auto",
          onSplit(self) {
            el.setAttribute("data-split-ready", "");
            return gsap.from(self.lines, {
              yPercent: 108,
              duration: 1.25,
              ease: "mspeed.out",
              stagger,
              delay,
              scrollTrigger: when === "scroll" ? { trigger: el, start: "top 90%", once: true } : undefined,
            });
          },
        });
        return () => split.revert();
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} data-split="" className={className}>
      {children}
    </Tag>
  );
}
