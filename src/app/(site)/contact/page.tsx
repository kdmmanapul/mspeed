import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { Reveal } from "@/components/motion/Reveal";
import { QuoteForm } from "@/components/quote/QuoteForm";
import { PageHero } from "@/components/sections/PageHero";
import { ArrowUpRight } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { branches } from "@/content/locations";
import { site } from "@/content/site";
import { messengerLink, telLink } from "@/lib/messenger";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Contact and Quotation Requests",
  description:
    "Request a quotation from MSpeed for paint protection film, ceramic or graphene coating, detailing, car wash or ceramic tint. Call 0917 583 0942 or message on Messenger.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const direct = Boolean(process.env.QUOTE_WEBHOOK_URL);

  return (
    <PageShell>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <PageHero
        eyebrow="Contact"
        title="Request a quote."
        lead="Tell the studio about your car and what you have in mind. Every quotation is prepared by MSpeed, for your car, at the branch you choose."
      />

      <section className="section-y bg-pearl" aria-label="Quotation request">
        <div className="shell grid-12 items-start gap-y-14">
          <div className="col-span-12 lg:col-span-7">
            <QuoteForm direct={direct} />
          </div>

          <aside aria-label="Direct contact" className="col-span-12 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:col-span-4 lg:col-start-9">
            <Reveal className="bg-navy p-7 text-white sm:p-9">
              <p className="eyebrow text-sky">Prefer to talk?</p>
              <a href={telLink(site.phone.e164)} className="display mt-5 block text-heading">
                {site.phone.display}
              </a>
              <p className="mt-3 text-sm text-frost">Call or text the studio directly.</p>

              <ul className="mt-8 border-b border-white/15">
                {branches.map((branch) => (
                  <li key={branch.slug} className="border-t border-white/15">
                    <a
                      href={messengerLink(`Hello ${branch.name}, I would like to request a quotation.`, branch.messenger)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-4 py-4"
                    >
                      <span>
                        <span className="eyebrow block text-frost">Messenger</span>
                        <span className="link-line mt-1.5 inline-block text-[1.02rem] font-medium">{branch.name}</span>
                      </span>
                      <ArrowUpRight size={15} className="text-sky transition-transform duration-500 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </li>
                ))}
              </ul>

              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <li>
                  <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" className="link-line inline-flex items-center gap-1.5">
                    Facebook <ArrowUpRight size={12} />
                  </a>
                </li>
                <li>
                  <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="link-line inline-flex items-center gap-1.5">
                    Instagram <ArrowUpRight size={12} />
                  </a>
                </li>
              </ul>
            </Reveal>
            <Reveal as="p" delay={120} className="mt-5 text-sm text-steel">
              Prices are not published on this site. They depend on the car, the product and the coverage, and are confirmed by MSpeed with your quotation.
            </Reveal>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
