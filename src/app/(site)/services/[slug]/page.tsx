import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Comparison } from "@/components/ui/Comparison";
import { ArrowUpRight, Plus } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { RENDER_CREDIT, serviceMedia, studioMedia } from "@/content/media";
import { projects } from "@/content/projects";
import { getService, services } from "@/content/services";
import { PREVIEW_DISCLAIMER } from "@/features/studio/lib/device";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

/**
 * Every slug is known at build time (generateStaticParams), so these pages are
 * fully prerendered. Reading `params` at the top of the page is therefore
 * intentional: the navigation waits for the finished page rather than flashing
 * a placeholder for content that is already static.
 */
export const instant = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return {
    title: service.seo.title,
    description: service.seo.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: { title: `${service.seo.title} | MSpeed`, description: service.seo.description, url: `/services/${service.slug}` },
  };
}

const coverage = [
  { label: "Bumper set", detail: "Front bumper and mirrors: the first surfaces to meet road debris.", picture: studioMedia.coverageBumper },
  { label: "Full front", detail: "Bumper, hood, fenders and mirrors. The usual starting point.", picture: studioMedia.coverageFullFront },
  { label: "Track pack", detail: "Full front plus rocker panels and pillars.", picture: studioMedia.coverageTrack },
  { label: "Full body", detail: "Every painted panel on the car.", picture: studioMedia.coverageFullBody },
];

const shades = [
  { label: "Clear glass", picture: studioMedia.tintClear },
  { label: "35% shade", picture: studioMedia.tint35 },
  { label: "5% shade", picture: studioMedia.tint5 },
];

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const position = services.indexOf(service);
  const next = services[(position + 1) % services.length];
  const related = projects.filter((project) => project.service === service.slug).slice(0, 4);

  return (
    <PageShell>
      <JsonLd
        data={[
          serviceSchema(service),
          faqSchema(service),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: service.name, path: `/services/${service.slug}` },
          ]),
        ]}
      />
      <PageHero
        eyebrow={service.name}
        crumbs={[{ label: "Services", href: "/services" }]}
        title={service.name}
        lead={service.summary}
        index={service.index}
        picture={serviceMedia[service.slug]}
        size="title"
        actions={
          <>
            <ButtonLink href={`/contact?service=${service.slug}`} size="lg">
              Request a quote
            </ButtonLink>
            {service.studio ? (
              <ButtonLink href="/studio" variant="outline-light" size="lg">
                Launch 3D Studio
              </ButtonLink>
            ) : null}
          </>
        }
      />

      {/* Overview */}
      <section className="section-y bg-pearl" aria-labelledby="overview-title">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-7">
            <p className="eyebrow mb-6 text-electric">Overview</p>
            <SplitReveal as="h2" id="overview-title" className="display text-title">
              {service.tagline}
            </SplitReveal>
            <div className="mt-10 flex max-w-[58ch] flex-col gap-6 text-lead text-slate">
              {service.body.map((paragraph) => (
                <Reveal as="p" key={paragraph}>
                  {paragraph}
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal as="aside" aria-label="At a glance" className="col-span-12 self-start bg-white p-7 shadow-[inset_0_0_0_1px_rgb(7_15_32/0.08)] sm:p-9 lg:col-span-4 lg:col-start-9">
            <p className="eyebrow text-steel">At a glance</p>
            <dl className="mt-5">
              {service.facts.map((fact) => (
                <div key={fact.label} className="border-t border-ink/12 py-4 first:border-t-0 first:pt-0">
                  <dt className="eyebrow text-electric">{fact.label}</dt>
                  <dd className="mt-2 text-[1.02rem] leading-snug">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Process */}
      <section className="on-dark section-y bg-navy text-white" aria-labelledby="process-title">
        <div className="shell">
          <div className="grid-12 gap-y-6 pb-[clamp(2.5rem,5vw,4.5rem)]">
            <p className="eyebrow col-span-12 flex items-center gap-2.5 text-sky lg:col-span-3 lg:pt-4">
              <span aria-hidden="true" className="size-1.5 bg-electric" />
              The work
            </p>
            <SplitReveal as="h2" id="process-title" className="display col-span-12 text-title lg:col-span-9">
              How the work is done.
            </SplitReveal>
          </div>
          <ol className="grid border-t border-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {service.steps.map((step, index) => (
              <Reveal
                as="li"
                key={step.title}
                delay={index * 90}
                className="border-b border-white/15 py-8 sm:pr-8 lg:border-b-0 lg:border-r lg:pl-8 lg:first:pl-0 lg:last:border-r-0"
              >
                <p className="eyebrow text-sky">Step 0{index + 1}</p>
                <h3 className="display mt-6 text-[clamp(1.4rem,2.2vw,2rem)]">{step.title}</h3>
                <p className="mt-4 max-w-[32ch] text-[0.97rem] text-frost">{step.detail}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Paint protection film: coverage packages */}
      {service.slug === "paint-protection-film" ? (
        <section className="section-y bg-pearl" aria-labelledby="coverage-title">
          <div className="shell">
            <div className="grid-12 items-end gap-y-8 pb-[clamp(2.5rem,5vw,4.5rem)]">
              <div className="col-span-12 lg:col-span-8">
                <p className="eyebrow mb-6 text-electric">Coverage</p>
                <SplitReveal as="h2" id="coverage-title" className="display text-title">
                  Decide where the film goes.
                </SplitReveal>
              </div>
              <Reveal as="p" className="col-span-12 max-w-[40ch] text-slate lg:col-span-4">
                Four common ways to cover a car, drawn on the Design Studio&rsquo;s concept coupé. Blue panels carry film; grey panels are bare. Your own coverage is agreed
                with the studio.
              </Reveal>
            </div>

            <ul className="grid gap-x-[clamp(1rem,2vw,2rem)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {coverage.map((item, index) => (
                <Reveal as="li" key={item.label} delay={index * 80}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-graphite">
                    <Image src={item.picture.src} alt={item.picture.alt} fill sizes="(min-width: 64rem) 23vw, (min-width: 40rem) 46vw, 94vw" placeholder="blur" className="object-cover" />
                  </div>
                  <p className="eyebrow mt-4 text-electric">0{index + 1}</p>
                  <h3 className="wide mt-2 text-[1.05rem] font-bold uppercase leading-tight">{item.label}</h3>
                  <p className="mt-2 max-w-[32ch] text-sm text-steel">{item.detail}</p>
                </Reveal>
              ))}
            </ul>

            <div className="mt-[clamp(4rem,8vw,7rem)] grid-12 items-center gap-y-10">
              <Reveal variant="wipe" className="col-span-12 lg:col-span-7">
                <Comparison
                  before={studioMedia.coverageFullFront}
                  after={studioMedia.coverageFinal}
                  beforeLabel="Coverage map"
                  afterLabel="Final look"
                  label="Compare the film coverage map with the finished appearance"
                  sizes="(min-width: 64rem) 56vw, 94vw"
                  className="reveal-media aspect-[4/3]"
                />
              </Reveal>
              <div className="col-span-12 lg:col-span-4 lg:col-start-9">
                <SplitReveal as="h3" className="display text-heading">
                  Clear film keeps the colour you chose.
                </SplitReveal>
                <Reveal as="p" className="mt-6 text-slate">
                  Drag the divider between the coverage map and the same car as it looks with clear film fitted. The paint underneath is unchanged.
                </Reveal>
                <Reveal as="p" className="eyebrow mt-6 text-steel">
                  {RENDER_CREDIT}
                </Reveal>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Ceramic tint: shades */}
      {service.slug === "ceramic-window-tint" ? (
        <section className="section-y bg-pearl" aria-labelledby="shades-title">
          <div className="shell">
            <div className="grid-12 items-end gap-y-8 pb-[clamp(2.5rem,5vw,4.5rem)]">
              <div className="col-span-12 lg:col-span-8">
                <p className="eyebrow mb-6 text-electric">Shades</p>
                <SplitReveal as="h2" id="shades-title" className="display text-title">
                  See the shade before you choose.
                </SplitReveal>
              </div>
              <Reveal as="p" className="col-span-12 max-w-[40ch] text-slate lg:col-span-4">
                Three example shades on the Design Studio&rsquo;s concept coupé. They illustrate how darkness changes the car; ask the studio which shades it offers.
              </Reveal>
            </div>
            <ul className="grid gap-[clamp(1rem,2vw,2rem)] md:grid-cols-3">
              {shades.map((shade, index) => (
                <Reveal as="li" key={shade.label} delay={index * 80}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                    <Image src={shade.picture.src} alt={shade.picture.alt} fill sizes="(min-width: 48rem) 31vw, 94vw" placeholder="blur" className="object-cover" />
                  </div>
                  <p className="mt-4 flex items-baseline justify-between">
                    <span className="wide text-[1.05rem] font-bold uppercase">{shade.label}</span>
                    <span className="eyebrow text-steel">{RENDER_CREDIT}</span>
                  </p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Design Studio */}
      {service.studio ? (
        <section className="on-dark relative overflow-hidden bg-ink text-white" aria-labelledby="studio-cta-title">
          <Image src={studioMedia.bay.src} alt="" fill sizes="100vw" placeholder="blur" className="object-cover opacity-55" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-ink)_8%,rgb(7_15_32/0.55)_60%,transparent)]" />
          <div className="shell section-y relative">
            <p className="eyebrow mb-6 text-sky">MSpeed Design Studio</p>
            <SplitReveal as="h2" id="studio-cta-title" className="display max-w-[14ch] text-title">
              {service.studio.label}.
            </SplitReveal>
            <Reveal as="p" className="mt-7 max-w-[44ch] text-lead text-pearl">
              {service.studio.note}
            </Reveal>
            <Reveal className="mt-9">
              <ButtonLink href="/studio" size="lg">
                Launch 3D Studio
              </ButtonLink>
            </Reveal>
            <p className="mt-8 max-w-[60ch] text-xs text-frost">{PREVIEW_DISCLAIMER}</p>
          </div>
        </section>
      ) : null}

      {/* Projects */}
      {related.length > 0 ? (
        <section className="section-y bg-white" aria-labelledby="related-title">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-6 pb-[clamp(2rem,4vw,3.5rem)]">
              <div>
                <p className="eyebrow mb-6 text-electric">From the project log</p>
                <SplitReveal as="h2" id="related-title" className="display text-title">
                  Recent {service.shortName} work.
                </SplitReveal>
              </div>
              <ButtonLink href="/projects" variant="outline">
                See the full log
              </ButtonLink>
            </div>
            <div className="grid grid-cols-2 gap-x-[clamp(1rem,2vw,2rem)] gap-y-10 lg:grid-cols-4">
              {related.map((project, index) => (
                <Reveal key={project.id} delay={index * 80}>
                  <ProjectCard project={project} sizes="(min-width: 64rem) 23vw, 46vw" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Questions */}
      <section className="section-y bg-pearl" aria-labelledby="questions-title">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <p className="eyebrow mb-6 text-electric">Questions</p>
            <SplitReveal as="h2" id="questions-title" className="display text-title">
              Good to know.
            </SplitReveal>
            <Reveal as="p" className="mt-7 max-w-[36ch] text-slate">
              Prices, durations and warranty terms depend on the car and the product, so they come from the studio with your quotation.
            </Reveal>
          </div>
          <div className="col-span-12 border-b border-ink/15 lg:col-span-7 lg:col-start-6">
            {service.questions.map((item) => (
              <details key={item.question} className="disclosure group border-t border-ink/15">
                <summary className="flex items-start justify-between gap-6 py-6">
                  <h3 className="wide text-[1.1rem] font-bold uppercase leading-tight sm:text-[1.25rem]">{item.question}</h3>
                  <Plus size={18} className="disclosure-icon mt-1 shrink-0 text-electric" />
                </summary>
                <p className="max-w-[58ch] pb-7 text-slate">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Next service */}
      <nav aria-label="Next service" className="on-dark bg-royal text-white">
        <Link href={`/services/${next.slug}`} className="group shell flex flex-wrap items-end justify-between gap-6 py-[clamp(3.5rem,7vw,6.5rem)]">
          <span>
            <span className="eyebrow block text-white/70">Next service / {next.index}</span>
            <span className="display mt-5 block text-title transition-transform duration-700 ease-expo group-hover:translate-x-3">{next.name}</span>
          </span>
          <ArrowUpRight size={44} className="transition-transform duration-700 ease-expo group-hover:-translate-y-2 group-hover:translate-x-2" />
        </Link>
      </nav>
    </PageShell>
  );
}
