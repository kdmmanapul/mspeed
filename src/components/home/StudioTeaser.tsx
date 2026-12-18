import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ButtonLink } from "@/components/ui/Button";
import { Comparison } from "@/components/ui/Comparison";
import { studioMedia } from "@/content/media";
import { PREVIEW_DISCLAIMER } from "@/features/studio/lib/device";
import { StudioPreview } from "./StudioPreview";

const capabilities = [
  { index: "01", title: "Paint and finish", detail: "Gloss, metallic, pearl, satin or matte, in any colour." },
  { index: "02", title: "Protection film", detail: "Choose coverage by panel and see exactly what is protected." },
  { index: "03", title: "Wraps and graphics", detail: "Contrast roofs, racing stripes, decals and your own artwork." },
  { index: "04", title: "Window tint", detail: "Compare shades on the windshield, front and rear glass." },
];

/**
 * Editorial introduction to the Design Studio. Everything here is a still
 * image; the real-time scene only loads on /studio.
 */
export function StudioTeaser() {
  return (
    <section className="on-dark relative overflow-hidden bg-ink text-white" aria-labelledby="studio-title">
      <div className="hex-field pointer-events-none absolute inset-x-0 top-0 h-[70%] [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />

      <div className="shell section-y relative">
        <div className="grid-12 items-end gap-y-8 pb-[clamp(2.5rem,5vw,4.5rem)]">
          <div className="col-span-12 lg:col-span-8">
            <p className="eyebrow mb-6 flex items-center gap-2.5 text-sky">
              <span aria-hidden="true" className="size-1.5 bg-electric" />
              MSpeed Design Studio
            </p>
            <SplitReveal as="h2" id="studio-title" className="display text-display">
              Your car.
              <br />
              Your vision.
            </SplitReveal>
          </div>
          <Reveal className="col-span-12 flex flex-col items-start gap-6 lg:col-span-4">
            <p className="max-w-[40ch] text-lead text-pearl">Try a finish, map out film coverage and test a tint in 3D, before anything touches your car.</p>
            <ButtonLink href="/studio" size="lg">
              Launch 3D Studio
            </ButtonLink>
          </Reveal>
        </div>

        <StudioPreview />

        <ul className="mt-[clamp(3.5rem,7vw,6rem)] grid border-t border-white/15 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map((item, index) => (
            <Reveal
              as="li"
              key={item.index}
              delay={index * 80}
              className="border-b border-white/15 py-7 sm:pr-8 lg:border-b-0 lg:border-r lg:pl-8 lg:first:pl-0 lg:last:border-r-0"
            >
              <p className="eyebrow text-sky">{item.index}</p>
              <h3 className="wide mt-5 text-[1.05rem] font-bold uppercase leading-tight">{item.title}</h3>
              <p className="mt-3 max-w-[30ch] text-sm text-frost">{item.detail}</p>
            </Reveal>
          ))}
        </ul>

        <div className="mt-[clamp(4rem,8vw,7rem)] grid-12 items-center gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <p className="eyebrow mb-5 text-sky">Coverage, then the result</p>
            <SplitReveal as="h3" className="display text-heading">
              Clear film changes what is protected, not what you see.
            </SplitReveal>
            <Reveal as="p" className="mt-6 max-w-[42ch] text-frost">
              Drag the divider. On the left, the panels that carry film in a full-front installation. On the right, the same car as it looks afterwards: the paint
              is untouched.
            </Reveal>
            <Reveal className="mt-8">
              <ButtonLink href="/services/paint-protection-film" variant="outline-light">
                About paint protection film
              </ButtonLink>
            </Reveal>
          </div>
          <Reveal variant="wipe" className="col-span-12 lg:col-span-7 lg:col-start-6">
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
        </div>

        <p className="mt-10 max-w-[70ch] text-xs text-frost">
          {PREVIEW_DISCLAIMER} The studio shows a concept car, not a specific make or model. Paint, wrap and graphics options are for exploring ideas; ask MSpeed which
          of them it offers.
        </p>
      </div>
    </section>
  );
}
