"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

export type RevealVariant = "up" | "fade" | "wipe" | "wipe-x" | "rule";

interface RevealProps {
  as?: ElementType;
  variant?: RevealVariant;
  /** Delay in milliseconds, for hand-tuned staggers. */
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

type Callback = () => void;
const callbacks = new WeakMap<Element, Callback>();
let observer: IntersectionObserver | null = null;

/** One observer for every reveal on the page. */
function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        callbacks.get(entry.target)?.();
        callbacks.delete(entry.target);
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
  );
  return observer;
}

/**
 * Reveals its content the first time it scrolls into view. The animation itself
 * lives in CSS (see globals.css), so there is no layout work on scroll and the
 * content stays visible without JavaScript or when motion is reduced.
 */
export function Reveal({ as: Tag = "div", variant = "up", delay = 0, className, style, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.hasAttribute("data-inview")) return;
    el.setAttribute("data-armed", "");
    const io = getObserver();
    callbacks.set(el, () => el.setAttribute("data-inview", ""));
    io.observe(el);
    return () => {
      callbacks.delete(el);
      io.unobserve(el);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      data-reveal={variant}
      className={className}
      style={delay ? ({ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties) : style}
    >
      {children}
    </Tag>
  );
}
