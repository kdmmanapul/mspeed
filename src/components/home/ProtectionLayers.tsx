"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ArrowUpRight } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

const LAYERS = [
  {
    id: "paint",
    mark: "A",
    title: "Paint and clear coat",
    body: "The finish the factory gave you. It is decontaminated and corrected first, because whatever goes on top seals in what is underneath.",
    href: "/services/professional-detailing",
    link: "Professional detailing",
  },
  {
    id: "film",
    mark: "B",
    title: "Paint protection film",
    body: "A clear, self-healing film: the physical barrier. Stone chips and scuffs land on it instead of the paint. It is fitted panel by panel, from the front end to the entire body.",
    href: "/services/paint-protection-film",
    link: "Paint protection film",
  },
  {
    id: "coating",
    mark: "C",
    title: "Ceramic or graphene coating",
    body: "A thin, hard layer bonded to the surface beneath it, paint or film. It deepens the gloss and makes water and dirt let go, so the car is easier to keep clean.",
    href: "/services/nano-ceramic-coating",
    link: "Coatings",
  },
] as const;

/** Lift of each plate above the paint, in rem, when the stack is fully separated. */
const LIFT = [0, 5.2, 9.6];

/**
 * How protection is layered, as an exploded diagram. The stack separates as the
 * section scrolls into place, and the plate that matches the paragraph being
 * read is brought forward. Pure CSS transforms: no canvas, no WebGL.
 */
export function ProtectionLayers() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      const steps = gsap.utils.toArray<HTMLElement>("[data-layer-step]", section);
      const triggers = steps.map((step, index) =>
        ScrollTrigger.create({
          trigger: step,
          start: "top 58%",
          end: "bottom 58%",
          onToggle: (self) => {
            if (self.isActive) setActive(index);
          },
        }),
      );

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          section.querySelector("[data-layer-stack]"),
          { "--spread": 0.08 },
          { "--spread": 1, ease: "none", scrollTrigger: { trigger: section, start: "top 75%", end: "top 5%", scrub: 0.6 } },
        );
      });

      return () => triggers.forEach((trigger) => trigger.kill());
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section-y bg-pearl" aria-labelledby="layers-title">
      <div className="shell">
        <div className="grid-12 gap-y-6 pb-[clamp(3rem,6vw,5rem)]">
          <p className="eyebrow col-span-12 flex items-center gap-2.5 text-electric lg:col-span-3 lg:pt-4">
            <span aria-hidden="true" className="size-1.5 bg-electric" />
            How it works
          </p>
          <SplitReveal as="h2" id="layers-title" className="display col-span-12 text-title lg:col-span-9">
            What stands between your paint and the road.
          </SplitReveal>
        </div>

        <div className="grid-12 items-start gap-y-10">
          {/* Diagram */}
          <div className="col-span-12 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:col-span-6">
            <div className="on-dark ticks relative text-sky">
              <div className="relative aspect-[5/4] overflow-hidden bg-navy sm:aspect-[4/3] lg:aspect-square lg:max-h-[calc(100svh-var(--header-h)-6rem)] lg:w-full">
                <div className="hex-field absolute inset-0 opacity-80" aria-hidden="true" />
                <div
                  data-layer-stack=""
                  aria-hidden="true"
                  className="absolute inset-0 [perspective:1600px]"
                  style={{ "--spread": 1 } as CSSProperties}
                >
                  <div className="absolute left-1/2 top-[58%] size-[52%] [transform-style:preserve-3d] [transform:translate(-50%,-50%)_rotateX(60deg)_rotateZ(-40deg)]">
                    {LAYERS.map((layer, index) => (
                      <div
                        key={layer.id}
                        className={cn(
                          "absolute inset-0 transition-[opacity,box-shadow,background-color] duration-700 ease-expo",
                          layer.id === "paint" && "bg-royal shadow-[inset_0_0_0_1px_rgb(126_166_245/0.5)]",
                          layer.id === "film" && "bg-white/[0.16] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.75)]",
                          layer.id === "coating" && "bg-electric/[0.22] shadow-[inset_0_0_0_1px_rgb(126_166_245/0.9)]",
                          active === index ? "opacity-100" : "opacity-45",
                        )}
                        style={{ transform: `translateZ(calc(var(--spread) * ${LIFT[index]}rem))` }}
                      >
                        {layer.id === "paint" ? (
                          <span className="absolute inset-x-0 top-[22%] h-[18%] bg-[linear-gradient(to_bottom,transparent,rgb(255_255_255/0.2),transparent)]" />
                        ) : null}
                        <span className={cn("eyebrow absolute left-3 top-3 transition-colors duration-500", active === index ? "text-white" : "text-white/60")}>
                          {layer.mark} / {layer.id}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="eyebrow absolute bottom-4 left-4 text-frost">Diagram, not to scale</p>
                <p className="eyebrow absolute bottom-4 right-4 text-white" aria-hidden="true">
                  {LAYERS[active].mark} / 0{active + 1}
                </p>
              </div>
            </div>
          </div>

          {/* Steps */}
          <ol className="col-span-12 lg:col-span-5 lg:col-start-8">
            {LAYERS.map((layer, index) => (
              <li
                key={layer.id}
                data-layer-step=""
                className={cn(
                  "border-t border-ink/15 py-9 transition-opacity duration-700 last:border-b lg:flex lg:min-h-[62svh] lg:flex-col lg:justify-center lg:py-14",
                  active === index ? "opacity-100" : "lg:opacity-35",
                )}
              >
                <p className="eyebrow mb-5 flex items-center gap-3 text-electric">
                  <span className="grid size-7 place-items-center bg-royal text-white">{layer.mark}</span>
                  Layer {index + 1} of {LAYERS.length}
                </p>
                <h3 className="display text-heading">{layer.title}</h3>
                <p className="mt-5 max-w-[46ch] text-slate">{layer.body}</p>
                <Link href={layer.href} className="link-line mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-royal">
                  {layer.link} <ArrowUpRight size={13} />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
