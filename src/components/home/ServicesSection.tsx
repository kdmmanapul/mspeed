import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ButtonLink } from "@/components/ui/Button";
import { ServiceIndex } from "./ServiceIndex";

export function ServicesSection() {
  return (
    <section className="on-dark section-y relative bg-navy text-white" aria-labelledby="services-title">
      <div className="shell">
        <div className="grid-12 items-end gap-y-8 pb-[clamp(3rem,6vw,5.5rem)]">
          <div className="col-span-12 lg:col-span-8">
            <p className="eyebrow mb-6 flex items-center gap-2.5 text-sky">
              <span aria-hidden="true" className="size-1.5 bg-electric" />
              Services
            </p>
            <SplitReveal as="h2" id="services-title" className="display text-display">
              Six ways to keep it new<span className="ml-[0.05em]">.</span>
            </SplitReveal>
          </div>
          <Reveal className="col-span-12 flex flex-col items-start gap-6 lg:col-span-4 lg:items-end lg:text-right">
            <p className="max-w-[36ch] text-frost">
              Each one is scoped to your car in person. Start with the one you came for; the rest is decided with the car in front of you.
            </p>
            <ButtonLink href="/services" variant="outline-light">
              All services
            </ButtonLink>
          </Reveal>
        </div>
        <ServiceIndex />
      </div>
    </section>
  );
}
