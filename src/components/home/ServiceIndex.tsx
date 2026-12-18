"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { serviceMedia } from "@/content/media";
import { services } from "@/content/services";
import { cn } from "@/lib/cn";

/**
 * The six services as an index. On wide screens a preview frame follows the
 * row under the pointer or keyboard focus; on small screens it is a plain list.
 */
export function ServiceIndex() {
  const [active, setActive] = useState(0);
  const current = services[active];

  return (
    <div className="grid-12 items-start gap-y-10">
      <ol className="col-span-12 border-b border-white/15 lg:col-span-7">
        {services.map((service, index) => (
          <li key={service.slug} className="border-t border-white/15">
            <Link
              href={`/services/${service.slug}`}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              className="group grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-x-5 lg:py-8"
            >
              <span className={cn("eyebrow transition-colors duration-500", active === index ? "text-sky" : "text-frost/70")}>{service.index}</span>
              <span className="block transition-transform duration-700 ease-expo group-hover:translate-x-2 group-focus-visible:translate-x-2">
                <span className="display block text-[clamp(1.35rem,3.1vw,2.9rem)] leading-[0.95]">{service.name}</span>
                <span className="mt-2.5 block text-[0.95rem] text-frost">{service.tagline}</span>
              </span>
              <ArrowUpRight
                size={18}
                className={cn(
                  "translate-y-1 transition-[transform,opacity,color] duration-700 ease-expo",
                  active === index ? "text-sky opacity-100" : "opacity-40",
                  "group-hover:-translate-y-0 group-hover:translate-x-1",
                )}
              />
            </Link>
          </li>
        ))}
      </ol>

      <div className="col-span-5 hidden lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:block xl:col-span-4 xl:col-start-9">
        <div className="ticks text-sky">
          <div className="relative aspect-[4/5] overflow-hidden bg-abyss">
            {services.map((service, index) => {
              const picture = serviceMedia[service.slug];
              return (
                <Image
                  key={service.slug}
                  src={picture.src}
                  alt=""
                  fill
                  sizes="(min-width: 80rem) 30vw, 38vw"
                  className={cn(
                    "object-cover transition-[opacity,transform,clip-path] duration-[1100ms] ease-expo",
                    active === index ? "opacity-100 [clip-path:inset(0)]" : "scale-[1.06] opacity-0 [clip-path:inset(0_0_100%_0)]",
                  )}
                  style={picture.focus ? { objectPosition: picture.focus } : undefined}
                />
              );
            })}
          </div>
        </div>
        <p className="eyebrow mt-3 flex justify-between gap-4 text-frost" aria-live="polite">
          <span>
            {current.index} / {current.shortName}
          </span>
          <span className="text-right">{serviceMedia[current.slug].credit}</span>
        </p>
      </div>
    </div>
  );
}
