import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Frame } from "@/components/ui/Frame";
import { ArrowUpRight } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { serviceMedia } from "@/content/media";
import { services } from "@/content/services";
import { cn } from "@/lib/cn";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Services: PPF, Ceramic and Graphene Coating, Detailing, Tint",
  description:
    "MSpeed services in Pampanga: paint protection film, premium nano ceramic coating, graphene coating, professional detailing, premium car wash and ceramic window tint.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <PageShell>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <PageHero
        eyebrow="Services"
        title="Protection, in six disciplines."
        lead="From a single wash to full-body film. Each service is scoped to your car, and each can stand alone or work as a layer in something larger."
        actions={
          <>
            <ButtonLink href="/contact" size="lg">
              Request a quote
            </ButtonLink>
            <ButtonLink href="/studio" variant="outline-light" size="lg">
              Launch 3D Studio
            </ButtonLink>
          </>
        }
      />

      <div className="bg-pearl">
        {services.map((service, index) => {
          const flipped = index % 2 === 1;
          return (
            <section key={service.slug} aria-labelledby={`${service.slug}-title`} className="border-b border-ink/10 py-[clamp(4rem,8vw,8rem)]">
              <div className="shell grid-12 items-center gap-y-10">
                <Frame
                  picture={serviceMedia[service.slug]}
                  ratio="aspect-[4/3]"
                  sizes="(min-width: 64rem) 44vw, 94vw"
                  className={cn("col-span-12 lg:col-span-5", flipped ? "lg:order-2 lg:col-start-8" : "")}
                />
                <div className={cn("col-span-12 lg:col-span-6", flipped ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
                  <p className="eyebrow mb-5 text-electric">
                    {service.index} / {service.shortName}
                  </p>
                  <SplitReveal as="h2" id={`${service.slug}-title`} className="display text-title">
                    {service.name}
                  </SplitReveal>
                  <Reveal as="p" className="mt-6 max-w-[46ch] text-lead text-slate">
                    {service.summary}
                  </Reveal>
                  <Reveal as="dl" className="mt-8 border-t border-ink/15">
                    {service.facts.slice(0, 3).map((fact) => (
                      <div key={fact.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-b border-ink/15 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
                        <dt className="eyebrow pt-1 text-steel">{fact.label}</dt>
                        <dd className="text-[0.98rem]">{fact.value}</dd>
                      </div>
                    ))}
                  </Reveal>
                  <Reveal className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                    <ButtonLink href={`/services/${service.slug}`} variant="ink">
                      {service.shortName} in detail
                    </ButtonLink>
                    <Link href={`/contact?service=${service.slug}`} className="link-line inline-flex items-center gap-1.5 text-sm font-semibold text-royal">
                      Request a quote <ArrowUpRight size={13} />
                    </Link>
                  </Reveal>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </PageShell>
  );
}
