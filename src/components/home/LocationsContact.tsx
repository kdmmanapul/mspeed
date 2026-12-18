import { BranchCard } from "@/components/locations/BranchCard";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { QuoteForm } from "@/components/quote/QuoteForm";
import { ButtonAnchor } from "@/components/ui/Button";
import { branches } from "@/content/locations";
import { site } from "@/content/site";
import { messengerLink, telLink } from "@/lib/messenger";

/** Where to find MSpeed and how to ask for a quotation, in one place. */
export function LocationsContact() {
  const direct = Boolean(process.env.QUOTE_WEBHOOK_URL);

  return (
    <section className="section-y bg-pearl" aria-labelledby="locations-title">
      <div className="shell">
        <div className="grid-12 items-end gap-y-8 pb-[clamp(2.5rem,5vw,4.5rem)]">
          <div className="col-span-12 lg:col-span-8">
            <p className="eyebrow mb-6 flex items-center gap-2.5 text-electric">
              <span aria-hidden="true" className="size-1.5 bg-electric" />
              Locations and contact
            </p>
            <SplitReveal as="h2" id="locations-title" className="display text-display">
              Two studios. One standard.
            </SplitReveal>
          </div>
          <Reveal className="col-span-12 flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <ButtonAnchor href={messengerLink("Hello MSpeed, I would like to ask about your services.")} variant="ink">
              Message on Messenger
            </ButtonAnchor>
            <ButtonAnchor href={telLink(site.phone.e164)} variant="outline" arrow={false}>
              {site.phone.display}
            </ButtonAnchor>
          </Reveal>
        </div>

        <div className="grid gap-[clamp(1rem,2vw,2rem)] md:grid-cols-2">
          {branches.map((branch, index) => (
            <Reveal key={branch.slug} delay={index * 120} className="flex">
              <BranchCard branch={branch} index={index} className="w-full" />
            </Reveal>
          ))}
        </div>

        <div id="quote" className="mt-[clamp(4.5rem,9vw,9rem)] grid-12 scroll-mt-[calc(var(--header-h)+2rem)] gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <p className="eyebrow mb-6 text-electric">Quotation</p>
            <SplitReveal as="h2" className="display text-title">
              Tell us about the car.
            </SplitReveal>
            <Reveal as="p" className="mt-7 max-w-[40ch] text-slate">
              Pricing depends on the car, its size and the condition of the paint, so every quotation is prepared by the studio. Give the team a starting point and
              they will take it from there.
            </Reveal>
          </div>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            <QuoteForm direct={direct} />
          </div>
        </div>
      </div>
    </section>
  );
}
