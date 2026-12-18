import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/sections/PageHero";
import { ArrowUpRight } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Credits and Licences",
  description: "Sources and licences for the photographs, 3D model, lighting environment and typefaces used on the MSpeed website.",
  alternates: { canonical: "/credits" },
};

interface Credit {
  item: string;
  detail: string;
  licence: string;
  href?: string;
  linkLabel?: string;
}

const groups: { title: string; note?: string; credits: Credit[] }[] = [
  {
    title: "Photography",
    note: "Photographs of cars and of the studio were published by MSpeed on its own pages and are used here to present the studio's work.",
    credits: [
      {
        item: "Studio and project photographs",
        detail: "MSpeed, from its Facebook page and its Instagram account @mspeedph. Each project links to the post it came from.",
        licence: "Copyright MSpeed",
        href: "https://www.instagram.com/mspeedph/",
        linkLabel: "@mspeedph",
      },
    ],
  },
  {
    title: "Design Studio",
    note: "Every image labelled “Design Studio render” was produced by this site from the scene described below. They show a concept car, not a customer's vehicle.",
    credits: [
      {
        item: "Vehicle model: “Car Concept”",
        detail:
          "Created by Eric Chadwick of Darmstadt Graphics Group GmbH (2024) and published in the Khronos Group glTF Sample Assets. Modified for this site: body shells divided into individual panels, materials replaced, the Khronos and 3D Commerce logos removed, geometry and textures compressed.",
        licence: "CC BY 4.0",
        href: "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept",
        linkLabel: "Source and licence",
      },
      {
        item: "Lighting environment: “Kloppenheim 06”",
        detail: "HDRI from Poly Haven, used for the open-air lighting preset.",
        licence: "CC0",
        href: "https://polyhaven.com/a/kloppenheim_06",
        linkLabel: "Poly Haven",
      },
      {
        item: "Studio lighting, floor and ceiling",
        detail: "Built procedurally for this site. The hexagonal ceiling follows the lighting of MSpeed's own bays.",
        licence: "Original work",
      },
    ],
  },
  {
    title: "Typefaces",
    credits: [
      {
        item: "Archivo",
        detail: "Omnibus-Type. Used for headlines and text.",
        licence: "SIL Open Font License 1.1",
        href: "https://fonts.google.com/specimen/Archivo",
        linkLabel: "Google Fonts",
      },
      {
        item: "Geist Mono",
        detail: "Vercel. Used for labels and figures.",
        licence: "SIL Open Font License 1.1",
        href: "https://fonts.google.com/specimen/Geist+Mono",
        linkLabel: "Google Fonts",
      },
    ],
  },
  {
    title: "Brand names",
    credits: [
      {
        item: "Avery Dennison, Merck, Durazane and vehicle makes",
        detail:
          "Trademarks of their respective owners. They are named only to identify the products MSpeed states it installs and the vehicles shown in its posts. No endorsement of this website is implied.",
        licence: "Trademarks",
      },
    ],
  },
];

export default function CreditsPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Credits"
        title="Credits and licences."
        lead="Where every picture, model and typeface on this site comes from, and the terms it is used under."
        size="title"
      />

      <section className="section-y bg-pearl" aria-label="Credits">
        <div className="shell flex flex-col gap-[clamp(3.5rem,7vw,6rem)]">
          {groups.map((group) => (
            <div key={group.title} className="grid-12 gap-y-6">
              <div className="col-span-12 lg:col-span-4">
                <h2 className="display text-heading">{group.title}</h2>
                {group.note ? <p className="mt-5 max-w-[38ch] text-sm text-steel">{group.note}</p> : null}
              </div>
              <ul className="col-span-12 border-b border-ink/15 lg:col-span-7 lg:col-start-6">
                {group.credits.map((credit) => (
                  <li key={credit.item} className="border-t border-ink/15 py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                      <h3 className="text-[1.1rem] font-semibold">{credit.item}</h3>
                      <span className="eyebrow text-electric">{credit.licence}</span>
                    </div>
                    <p className="mt-3 max-w-[62ch] text-slate">{credit.detail}</p>
                    {credit.href ? (
                      <a href={credit.href} target="_blank" rel="noopener noreferrer" className="link-line mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-royal">
                        {credit.linkLabel} <ArrowUpRight size={13} />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
