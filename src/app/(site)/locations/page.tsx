import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { BranchCard } from "@/components/locations/BranchCard";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { branches } from "@/content/locations";
import { branchSchema, breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Locations: San Fernando and Angeles City, Pampanga",
  description:
    "Find MSpeed in Pampanga: Lazatin Boulevard, Dolores, City of San Fernando, and McArthur Highway, Pulungbulu, Angeles City. Directions, phone and Messenger.",
  alternates: { canonical: "/locations" },
};

export default function LocationsPage() {
  return (
    <PageShell>
      <JsonLd
        data={[
          ...branches.map(branchSchema),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Locations", path: "/locations" },
          ]),
        ]}
      />
      <PageHero
        eyebrow="Locations"
        title="Two studios in Pampanga."
        lead="One on Lazatin Boulevard in the City of San Fernando, one on McArthur Highway in Angeles City."
        actions={
          <ButtonLink href="/contact" size="lg">
            Request a quote
          </ButtonLink>
        }
      />

      <section className="section-y bg-pearl" aria-label="Branches">
        <div className="shell">
          <div className="grid gap-[clamp(1rem,2vw,2rem)] md:grid-cols-2">
            {branches.map((branch, index) => (
              <Reveal key={branch.slug} delay={index * 120} className="flex">
                <BranchCard branch={branch} index={index} className="w-full" />
              </Reveal>
            ))}
          </div>

          <div className="mt-[clamp(4rem,8vw,7rem)] grid-12 gap-y-8">
            <div className="col-span-12 lg:col-span-5">
              <p className="eyebrow mb-6 text-electric">Before you drive over</p>
              <SplitReveal as="h2" className="display text-heading">
                Message first. It saves you a trip.
              </SplitReveal>
            </div>
            <Reveal className="col-span-12 flex flex-col gap-5 text-slate lg:col-span-6 lg:col-start-7">
              <p>
                Film and coating work takes time and bay space. Send a message or call ahead so the team can tell you when to bring the car in and how long it will
                be needed.
              </p>
              <p>
                Opening hours are not listed here because MSpeed has not published them. The quickest way to check is Messenger: each branch has its own page.
              </p>
            </Reveal>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
