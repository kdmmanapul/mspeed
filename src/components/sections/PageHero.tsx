import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import type { Picture } from "@/content/media";
import { cn } from "@/lib/cn";

interface Crumb {
  label: string;
  href: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  crumbs?: Crumb[];
  /** Buttons or links shown under the lead. */
  actions?: ReactNode;
  /** Large mono figure in the corner, e.g. a service number. */
  index?: string;
  picture?: Picture;
  size?: "display" | "title";
}

/** Opening band for every interior page: always dark, so the header reads white at the top. */
export function PageHero({ eyebrow, title, lead, crumbs, actions, index, picture, size = "display" }: PageHeroProps) {
  return (
    <header className="on-dark relative isolate overflow-hidden bg-navy text-white">
      <div className="hex-field pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden="true" />

      <div className={cn("shell pt-[calc(var(--header-h)+clamp(3rem,9vw,8rem))]", picture ? "pb-0" : "pb-[clamp(3rem,7vw,6rem)]")}>
        {crumbs ? (
          <nav aria-label="Breadcrumb" className="eyebrow mb-8 text-frost">
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {crumbs.map((crumb) => (
                <li key={crumb.href} className="flex items-center gap-3">
                  <Link href={crumb.href} className="link-line">
                    {crumb.label}
                  </Link>
                  <span aria-hidden="true">/</span>
                </li>
              ))}
              <li aria-current="page" className="text-white">
                {eyebrow}
              </li>
            </ol>
          </nav>
        ) : (
          <p className="eyebrow mb-8 flex items-center gap-2.5 text-sky">
            <span aria-hidden="true" className="size-1.5 bg-electric" />
            {eyebrow}
          </p>
        )}

        <div className="flex items-start justify-between gap-8">
          <SplitReveal as="h1" when="load" delay={0.1} className={cn("display max-w-[16ch]", size === "display" ? "text-display" : "text-title")}>
            {title}
          </SplitReveal>
          {index ? (
            <span aria-hidden="true" className="eyebrow mt-3 hidden shrink-0 text-frost md:block">
              {index} / 06
            </span>
          ) : null}
        </div>

        {lead || actions ? (
          <div className="rule mt-[clamp(2.5rem,5vw,4.5rem)] grid-12 gap-y-8 pt-7">
            {lead ? (
              <Reveal as="p" delay={250} className="col-span-12 text-lead text-pearl md:col-span-8 lg:col-span-6">
                {lead}
              </Reveal>
            ) : null}
            {actions ? (
              <Reveal delay={350} className="col-span-12 flex flex-wrap items-start gap-3 lg:col-span-6 lg:justify-end">
                {actions}
              </Reveal>
            ) : null}
          </div>
        ) : null}
      </div>

      {picture ? (
        <figure className="shell mt-[clamp(2.5rem,6vw,5rem)]">
          <Reveal variant="wipe" delay={200} className="relative aspect-[4/3] overflow-hidden bg-abyss sm:aspect-[21/9]">
            <Image
              src={picture.src}
              alt={picture.alt}
              fill
              priority
              sizes="(min-width: 120rem) 1800px, 94vw"
              placeholder="blur"
              className="reveal-media object-cover"
              style={picture.focus ? { objectPosition: picture.focus } : undefined}
            />
          </Reveal>
          <figcaption className="eyebrow py-4 text-frost">{picture.credit}</figcaption>
        </figure>
      ) : null}
    </header>
  );
}
