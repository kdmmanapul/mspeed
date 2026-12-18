import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import type { Picture } from "@/content/media";
import { cn } from "@/lib/cn";

interface FrameProps {
  picture: Picture;
  /** Tailwind aspect-ratio (or height) classes for the image box. */
  ratio?: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Hide the source line when the surrounding layout already states it. */
  hideCredit?: boolean;
  /** Colour of the caption and corner ticks. */
  tone?: "light" | "dark";
  delay?: number;
}

/**
 * A photograph or render in a ticked frame. The picture is uncovered by a
 * film-edge wipe the first time it scrolls into view, and its source is
 * printed underneath so renders are never mistaken for photographs.
 */
export function Frame({ picture, ratio = "aspect-[4/3]", sizes, className, priority, hideCredit, tone = "light", delay }: FrameProps) {
  return (
    <figure className={className}>
      <div className={cn("ticks", tone === "dark" ? "text-sky" : "text-electric")}>
        <Reveal variant="wipe" delay={delay} className={cn("relative overflow-hidden bg-navy", ratio)}>
          <Image
            src={picture.src}
            alt={picture.alt}
            fill
            sizes={sizes}
            priority={priority}
            placeholder="blur"
            className="reveal-media object-cover"
            style={picture.focus ? { objectPosition: picture.focus } : undefined}
          />
        </Reveal>
      </div>
      {hideCredit ? null : (
        <figcaption className={cn("eyebrow mt-3", tone === "dark" ? "text-frost" : "text-steel")}>{picture.credit}</figcaption>
      )}
    </figure>
  );
}
