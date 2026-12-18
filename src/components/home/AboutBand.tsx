import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ButtonLink } from "@/components/ui/Button";
import { Frame } from "@/components/ui/Frame";
import { brandMedia } from "@/content/media";
import { site } from "@/content/site";

/** Each line is something MSpeed states on its own pages. */
const facts = [
  { label: "Established", value: `Trusted since ${site.established}` },
  { label: "Studios", value: "City of San Fernando and Angeles City, Pampanga" },
  { label: "Film", value: "Avery Dennison approved installers" },
  { label: "Coatings", value: "Applied in a dust-free coating room" },
];

export function AboutBand() {
  return (
    <section className="on-dark section-y relative overflow-hidden bg-royal text-white" aria-labelledby="about-title">
      <div className="shell grid-12 items-center gap-y-12">
        <Frame
          picture={brandMedia.detail}
          ratio="aspect-[4/5]"
          sizes="(min-width: 64rem) 34vw, 94vw"
          tone="dark"
          className="col-span-12 sm:col-span-8 lg:col-span-4"
        />

        <div className="col-span-12 lg:col-span-7 lg:col-start-6">
          <p className="eyebrow mb-6 flex items-center gap-2.5 text-white/80">
            <span aria-hidden="true" className="size-1.5 bg-white" />
            About MSpeed
          </p>
          {/* The studio's own slogan. */}
          <SplitReveal as="h2" id="about-title" className="display text-title">
            Quality speaks louder than price.
          </SplitReveal>
          <Reveal as="p" className="mt-8 max-w-[52ch] text-lead text-white/85">
            The studio&rsquo;s own slogan sets the tone. The work is detailing first: the films, the coatings and the lighting are all there to serve the finish.
          </Reveal>

          <dl className="mt-12 border-t border-white/20">
            {facts.map((fact, index) => (
              <Reveal key={fact.label} delay={index * 70} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-b border-white/20 py-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <dt className="eyebrow pt-1 text-white/65">{fact.label}</dt>
                <dd className="text-[1.02rem]">{fact.value}</dd>
              </Reveal>
            ))}
          </dl>

          <Reveal className="mt-10">
            <ButtonLink href="/about" variant="light">
              About the studio
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
