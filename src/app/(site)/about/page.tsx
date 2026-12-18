import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubText } from "@/components/motion/ScrubText";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Frame } from "@/components/ui/Frame";
import { JsonLd } from "@/components/ui/JsonLd";
import { branches } from "@/content/locations";
import { brandMedia } from "@/content/media";
import { site } from "@/content/site";
import { breadcrumbSchema, organizationSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "About MSpeed: Professional Auto Detailing in Pampanga",
  description:
    "MSpeed is a professional auto detailing studio with branches in the City of San Fernando and Angeles City, Pampanga. Trusted since 2016.",
  alternates: { canonical: "/about" },
};

/**
 * Everything on this page is taken from MSpeed's own public pages. There are
 * no customer counts, awards, team biographies or testimonials because none
 * have been supplied or verified. See docs/CONTENT-SOURCES.md.
 */
const record = [
  { label: "Trading as", value: `${site.wordmark}, ${site.descriptor}` },
  { label: "Since", value: String(site.established) },
  { label: "Studios", value: branches.map((branch) => branch.city).join(" and ") },
  { label: "Region", value: site.region },
  { label: "Services", value: "Paint protection film, ceramic and graphene coating, detailing, car wash, ceramic tint" },
  { label: "Film", value: "Avery Dennison Xtreme, Ultima and Ultima Plus; M Speed Polycarbonate Hybrid PPF in 8.5 mil and 10 mil" },
  { label: "Coating", value: "Premium nano ceramic coating; Merck Durazane graphene coating" },
  { label: "Accreditation", value: "Avery Dennison approved installers" },
];

const bay = [
  {
    title: "Light you cannot hide from",
    body: "The bays are lit by a ceiling of hexagonal LED tubes. Even, shadowless light is what makes swirls, high spots and film edges visible while they can still be put right.",
  },
  {
    title: "A room for coatings",
    body: "Coatings are applied in a dedicated dust-free coating room, so nothing settles on the paint while the coating sets.",
  },
  {
    title: "A floor that shows everything",
    body: "Royal blue epoxy underfoot, marked out in lanes. It is the colour this site borrows, and the reason the studio looks the way it does in every photograph.",
  },
];

export default function AboutPage() {
  return (
    <PageShell>
      <JsonLd
        data={[
          organizationSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <PageHero
        eyebrow="About MSpeed"
        title={`Detailing, taken seriously since ${site.established}.`}
        lead="MSpeed is a professional auto detailing studio in Pampanga, with a bay in the City of San Fernando and another in Angeles City."
        picture={brandMedia.hero}
      />

      <section className="section-y bg-pearl" aria-labelledby="motto-title">
        <div className="shell grid-12 gap-y-10">
          <p className="eyebrow col-span-12 flex items-center gap-2.5 text-electric lg:col-span-3 lg:pt-4">
            <span aria-hidden="true" className="size-1.5 bg-electric" />
            In the studio&rsquo;s words
          </p>
          <div className="col-span-12 lg:col-span-9">
            <ScrubText as="h2" className="display text-title">
              Quality speaks louder than price.
            </ScrubText>
            <span id="motto-title" className="sr-only">
              The MSpeed slogan
            </span>
            <Reveal as="p" className="mt-10 max-w-[56ch] text-lead text-slate">
              It is the line MSpeed signs its work with, alongside two others: &ldquo;Trusted since {site.established}&rdquo; and &ldquo;Your car. Your investment. Our
              standard.&rdquo; Together they say what the studio is for: looking after cars properly.
            </Reveal>
          </div>
        </div>
      </section>

      <section className="on-dark section-y bg-navy text-white" aria-labelledby="bay-title">
        <div className="shell">
          <div className="grid-12 items-end gap-y-10 pb-[clamp(3rem,6vw,5rem)]">
            <div className="col-span-12 lg:col-span-7">
              <p className="eyebrow mb-6 flex items-center gap-2.5 text-sky">
                <span aria-hidden="true" className="size-1.5 bg-electric" />
                The bay
              </p>
              <SplitReveal as="h2" id="bay-title" className="display text-title">
                Built around the finish.
              </SplitReveal>
            </div>
            <Frame
              picture={brandMedia.lineup}
              ratio="aspect-[16/10]"
              sizes="(min-width: 64rem) 34vw, 94vw"
              tone="dark"
              className="col-span-12 lg:col-span-4 lg:col-start-9"
            />
          </div>
          <ol className="grid border-t border-white/15 md:grid-cols-3">
            {bay.map((item, index) => (
              <Reveal
                as="li"
                key={item.title}
                delay={index * 90}
                className="border-b border-white/15 py-9 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0"
              >
                <p className="eyebrow text-sky">0{index + 1}</p>
                <h3 className="display mt-6 text-[clamp(1.35rem,2vw,1.9rem)]">{item.title}</h3>
                <p className="mt-4 max-w-[38ch] text-[0.97rem] text-frost">{item.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y bg-pearl" aria-labelledby="record-title">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-4">
            <p className="eyebrow mb-6 text-electric">On the record</p>
            <SplitReveal as="h2" id="record-title" className="display text-title">
              The facts, plainly.
            </SplitReveal>
            <Reveal as="p" className="mt-7 max-w-[38ch] text-slate">
              No inflated numbers and no borrowed praise. This is what MSpeed states about itself on its own pages, and nothing more.
            </Reveal>
            <Frame picture={brandMedia.detail} ratio="aspect-[4/3]" sizes="(min-width: 64rem) 30vw, 94vw" className="mt-10 hidden lg:block" />
          </div>
          <dl className="col-span-12 border-t border-ink/15 lg:col-span-7 lg:col-start-6">
            {record.map((item, index) => (
              <Reveal key={item.label} delay={index * 50} className="grid grid-cols-1 gap-2 border-b border-ink/15 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                <dt className="eyebrow pt-1.5 text-steel">{item.label}</dt>
                <dd className="text-lead">{item.value}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="on-dark bg-royal text-white" aria-labelledby="about-cta">
        <div className="shell flex flex-wrap items-end justify-between gap-8 py-[clamp(3.5rem,7vw,6.5rem)]">
          <h2 id="about-cta" className="display max-w-[15ch] text-title">
            See the studio for yourself.
          </h2>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/locations" variant="light" size="lg">
              Find a branch
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline-light" size="lg">
              Request a quote
            </ButtonLink>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
