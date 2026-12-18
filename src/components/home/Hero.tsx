import Image from "next/image";
import type { CSSProperties } from "react";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowDown } from "@/components/ui/Icons";
import { brandMedia } from "@/content/media";
import { site } from "@/content/site";

/**
 * Opening frame: MSpeed's own photograph, full screen, with the headline set
 * across the bottom third. Photography only; the 3D scene lives at /studio.
 */
export function Hero() {
  const picture = brandMedia.hero;

  return (
    <section className="on-dark relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-ink text-white">
      {/* On a phone the photograph is a band across the top, so more of its width is in view;
          filling a tall screen would leave a thin slice of it. From tablets up it fills the frame. */}
      <Parallax className="absolute! inset-x-0 top-0 -z-20 h-[56svh] sm:inset-0 sm:h-auto" amount={5}>
        <Image
          src={picture.src}
          alt={picture.alt}
          fill
          priority
          // The photograph is 2.5 times wider than it is tall, and its frame is 1.2 times the height
          // on show. So it is drawn far wider than the screen: tell the browser how wide.
          sizes="(max-width: 639px) 170vh, (max-aspect-ratio: 3/1) 300vh, 100vw"
          placeholder="blur"
          className="hero-media object-cover object-[72%_50%] sm:[object-position:var(--focus)]"
          style={{ "--focus": picture.focus } as CSSProperties}
        />
      </Parallax>
      {/* One tonal wash, so type stays legible over any part of the photograph. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--color-ink)_0%,rgb(7_15_32/0.72)_34%,rgb(13_30_63/0.34)_66%,rgb(7_15_32/0.62)_100%)] max-sm:hidden"
      />
      {/* Phone: the band fades into solid ink where the text begins. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[56svh] bg-[linear-gradient(to_top,var(--color-ink)_0%,rgb(7_15_32/0.5)_30%,rgb(13_30_63/0.12)_62%,rgb(7_15_32/0.5)_100%)] sm:hidden"
      />

      <div className="shell pb-6 pt-[calc(var(--header-h)+3rem)] sm:pb-8">
        <Reveal variant="fade" className="eyebrow mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-white/80 sm:mb-8">
          <span className="flex items-center gap-2.5">
            <span aria-hidden="true" className="size-1.5 bg-electric" />
            {site.descriptor}
          </span>
          <span>{site.region}</span>
          <span>{site.tagline}</span>
        </Reveal>

        <SplitReveal as="h1" when="load" delay={0.15} stagger={0.12} className="display text-[clamp(2.3rem,9.3vw,11rem)]">
          Protection.
          <br />
          Perfected.
        </SplitReveal>

        <div className="rule mt-8 grid-12 gap-y-7 pt-6 sm:mt-12 sm:pt-7">
          <Reveal as="p" delay={500} className="col-span-12 text-lead text-pearl md:col-span-7 lg:col-span-5">
            Paint protection film, ceramic and graphene coatings, detailing and ceramic tint, from a studio that has cared for Pampanga&rsquo;s cars since {site.established}.
          </Reveal>
          <Reveal delay={620} className="col-span-12 flex flex-wrap items-start gap-3 md:col-span-5 md:justify-end lg:col-span-7">
            <ButtonLink href="/contact" size="lg">
              Request a quote
            </ButtonLink>
            <ButtonLink href="/services" variant="outline-light" size="lg">
              Explore services
            </ButtonLink>
          </Reveal>
        </div>

        <div className="eyebrow mt-8 flex items-center justify-between text-white/55 sm:mt-10">
          <span>{picture.credit}</span>
          <a href="#standard" className="group flex items-center gap-2 text-white/80 transition-colors hover:text-white">
            Scroll
            <ArrowDown size={13} className="transition-transform duration-500 ease-expo group-hover:translate-y-1" />
          </a>
        </div>
      </div>
    </section>
  );
}
