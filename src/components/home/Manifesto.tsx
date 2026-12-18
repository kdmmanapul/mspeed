import { Reveal } from "@/components/motion/Reveal";
import { ScrubText } from "@/components/motion/ScrubText";
import { site } from "@/content/site";

/** Figures that MSpeed itself publishes. Nothing here is an estimate. */
const facts = [
  { value: String(site.established), label: "Trusted since" },
  { value: "02", label: "Studios in Pampanga: City of San Fernando and Angeles City" },
  { value: "06", label: "Services, from paint protection film to window tint" },
  { value: "03", label: "Avery Dennison film lines installed: Xtreme, Ultima and Ultima Plus" },
];

export function Manifesto() {
  return (
    <section id="standard" className="section-y scroll-mt-0 bg-pearl">
      <div className="shell grid-12 gap-y-10">
        <p className="eyebrow col-span-12 flex items-center gap-2.5 text-electric lg:col-span-3 lg:pt-4">
          <span aria-hidden="true" className="size-1.5 bg-electric" />
          The standard
        </p>
        <div className="col-span-12 lg:col-span-9">
          {/* MSpeed's own line, as it appears on the studio's posts. */}
          <ScrubText as="h2" className="display text-title">
            Your car. Your investment. Our standard.
          </ScrubText>
          <Reveal as="p" className="mt-10 max-w-[56ch] text-lead text-slate">
            MSpeed treats every car as what it is to its owner: an investment. Film takes the impacts, coatings carry the gloss, and careful hands look after
            everything in between, at two studios in Pampanga.
          </Reveal>
        </div>
      </div>

      <div className="shell mt-[clamp(4rem,8vw,7rem)]">
        <dl className="grid grid-cols-2 border-t border-ink/15 lg:grid-cols-4">
          {facts.map((fact, index) => (
            <Reveal
              key={fact.label}
              delay={index * 90}
              className="flex flex-col gap-5 border-b border-ink/15 py-7 pr-6 lg:border-b-0 lg:border-r lg:pl-6 lg:first:pl-0 lg:last:border-r-0"
            >
              <dt className="order-2 max-w-[24ch] text-sm leading-snug text-steel">{fact.label}</dt>
              <dd className="display order-1 text-[clamp(2.6rem,5.4vw,5.5rem)] text-royal">{fact.value}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
