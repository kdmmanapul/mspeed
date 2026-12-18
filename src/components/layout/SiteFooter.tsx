import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { branches } from "@/content/locations";
import { primaryNav } from "@/content/navigation";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { messengerLink, telLink } from "@/lib/messenger";

export function SiteFooter() {
  return (
    <footer className="on-dark relative overflow-hidden bg-ink text-white">
      <div className="hex-field pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" aria-hidden="true" />

      <div className="shell relative pt-[var(--section)]">
        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-12 lg:col-span-8">
            <p className="eyebrow mb-6 text-sky">Start with a conversation</p>
            <SplitReveal as="h2" className="display text-display">
              Your car deserves the standard.
            </SplitReveal>
          </div>
          <Reveal className="col-span-12 flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <ButtonLink href="/contact" variant="primary" size="lg">
              Request a quote
            </ButtonLink>
            <ButtonLink href="/studio" variant="outline-light" size="lg">
              Launch 3D Studio
            </ButtonLink>
          </Reveal>
        </div>

        <div className="rule mt-[clamp(4rem,8vw,8rem)] grid grid-cols-2 gap-x-6 gap-y-12 pt-10 md:grid-cols-4 lg:grid-cols-12">
          <div className="col-span-2 md:col-span-4 lg:col-span-3">
            <p className="eyebrow mb-4 text-frost">Contact</p>
            <a href={telLink(site.phone.e164)} className="display block text-heading">
              {site.phone.display}
            </a>
            <ul className="mt-5 flex flex-col gap-2 text-sm text-frost">
              <li>
                <a href={messengerLink()} target="_blank" rel="noopener noreferrer" className="link-line inline-flex items-center gap-1.5 text-white">
                  Message us on Messenger <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" className="link-line inline-flex items-center gap-1.5 text-white">
                  Facebook <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="link-line inline-flex items-center gap-1.5 text-white">
                  Instagram <ArrowUpRight size={13} />
                </a>
              </li>
            </ul>
          </div>

          {branches.map((branch) => (
            <div key={branch.slug} className="col-span-1 md:col-span-2 lg:col-span-2">
              <p className="eyebrow mb-4 text-frost">{branch.city}</p>
              <address className="text-sm not-italic leading-relaxed">
                {branch.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <Link href={`/locations/${branch.slug}`} className="link-line mt-3 inline-flex items-center gap-1.5 text-sm text-sky">
                Directions <ArrowUpRight size={13} />
              </Link>
            </div>
          ))}

          <nav aria-label="Services" className="col-span-1 md:col-span-2 lg:col-span-3">
            <p className="eyebrow mb-4 text-frost">Services</p>
            <ul className="flex flex-col gap-2 text-sm">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link href={`/services/${service.slug}`} className="link-line">
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer" className="col-span-1 md:col-span-2 lg:col-span-2">
            <p className="eyebrow mb-4 text-frost">Explore</p>
            <ul className="flex flex-col gap-2 text-sm">
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-line">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/credits" className="link-line">
                  Credits
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 pb-6 text-xs text-frost md:flex-row md:items-center md:justify-between">
          <p>
            © {site.name}. {site.tagline}.
          </p>
          <p className="max-w-xl md:text-right">
            Design Studio previews are illustrative. Colours, film availability, coverage and pricing are confirmed by MSpeed.
          </p>
        </div>
      </div>

      {/* Oversized wordmark, cropped by the bottom edge of the page. */}
      <div aria-hidden="true" className="pointer-events-none relative select-none overflow-hidden">
        <p className="slant -mb-[0.19em] whitespace-nowrap text-center text-[23.5vw] font-extrabold uppercase leading-[0.8] tracking-[-0.04em] text-white/[0.06]">
          MSpeed
        </p>
      </div>
    </footer>
  );
}
