import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { BranchCard } from "@/components/locations/BranchCard";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { ArrowUpRight } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { branches, getBranch } from "@/content/locations";
import { services } from "@/content/services";
import { messengerLink } from "@/lib/messenger";
import { branchSchema, breadcrumbSchema } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

/**
 * Every slug is known at build time (generateStaticParams), so these pages are
 * fully prerendered. Reading `params` at the top of the page is therefore
 * intentional: the navigation waits for the finished page rather than flashing
 * a placeholder for content that is already static.
 */
export const instant = false;

export function generateStaticParams() {
  return branches.map((branch) => ({ slug: branch.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const branch = getBranch(slug);
  if (!branch) return {};
  const description = `${branch.name}: ${branch.address.join(", ")}. Paint protection film, ceramic and graphene coating, detailing, car wash and ceramic tint. Call ${branch.phone.display}.`;
  return {
    title: `${branch.name}: Auto Detailing and PPF in ${branch.city}`,
    description,
    alternates: { canonical: `/locations/${branch.slug}` },
    openGraph: { title: branch.name, description, url: `/locations/${branch.slug}` },
  };
}

export default async function BranchPage({ params }: Props) {
  const { slug } = await params;
  const branch = getBranch(slug);
  if (!branch) notFound();

  const index = branches.indexOf(branch);
  const other = branches.find((item) => item.slug !== branch.slug);

  return (
    <PageShell>
      <JsonLd
        data={[
          branchSchema(branch),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Locations", path: "/locations" },
            { name: branch.name, path: `/locations/${branch.slug}` },
          ]),
        ]}
      />
      <PageHero
        eyebrow={branch.city}
        crumbs={[{ label: "Locations", href: "/locations" }]}
        title={branch.name}
        lead={branch.intro}
        size="title"
        actions={
          <>
            <ButtonLink href={`/contact?branch=${branch.slug}`} size="lg">
              Request a quote
            </ButtonLink>
            <ButtonAnchor href={messengerLink(`Hello ${branch.name}, I would like to ask about your services.`, branch.messenger)} variant="outline-light" size="lg">
              Message this branch
            </ButtonAnchor>
          </>
        }
      />

      <section className="section-y bg-pearl" aria-label="Visit and contact">
        <div className="shell grid-12 items-start gap-y-12">
          <Reveal className="col-span-12 lg:col-span-6">
            <BranchCard branch={branch} index={index} linked={false} />
          </Reveal>

          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <p className="eyebrow mb-6 text-electric">Services</p>
            <SplitReveal as="h2" className="display text-heading">
              What MSpeed does.
            </SplitReveal>
            <ul className="mt-8 border-b border-ink/15">
              {services.map((service) => (
                <li key={service.slug} className="border-t border-ink/15">
                  <Link href={`/services/${service.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                    <span className="flex items-baseline gap-4">
                      <span className="eyebrow text-steel">{service.index}</span>
                      <span className="link-line text-[1.05rem] font-medium">{service.name}</span>
                    </span>
                    <ArrowUpRight size={14} className="opacity-40 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
            <Reveal as="p" className="mt-6 text-sm text-steel">
              Opening hours are not listed because MSpeed has not published them. Message or call the branch to confirm its hours, and that the service you want is offered there, before you visit.
            </Reveal>
          </div>
        </div>
      </section>

      {other ? (
        <nav aria-label="Other branch" className="on-dark bg-navy text-white">
          <Link href={`/locations/${other.slug}`} className="group shell flex flex-wrap items-end justify-between gap-6 py-[clamp(3.5rem,7vw,6.5rem)]">
            <span>
              <span className="eyebrow block text-frost">The other studio</span>
              <span className="display mt-5 block text-title transition-transform duration-700 ease-expo group-hover:translate-x-3">{other.city}</span>
            </span>
            <ArrowUpRight size={44} className="transition-transform duration-700 ease-expo group-hover:-translate-y-2 group-hover:translate-x-2" />
          </Link>
        </nav>
      ) : null}
    </PageShell>
  );
}
