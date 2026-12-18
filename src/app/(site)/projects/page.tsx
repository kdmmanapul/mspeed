import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectLog } from "@/components/projects/ProjectLog";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonAnchor, ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { formatMonth } from "@/lib/format";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Projects: Recent PPF and Coating Work",
  description:
    "Recent paint protection film and coating projects from the MSpeed bays in Pampanga, each taken from the studio's own published posts.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  const dates = projects.map((project) => project.date).sort();
  const from = formatMonth(dates[0]);
  const to = formatMonth(dates[dates.length - 1]);

  return (
    <PageShell>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ])}
      />
      <PageHero
        eyebrow="Project log"
        title="Fresh from the bay."
        lead="A running record of cars MSpeed has published from its own bays. Every entry links to the original post, where the film or coating is named by the studio."
        actions={
          <ButtonAnchor href={site.social.instagram} variant="outline-light" size="lg">
            Follow @mspeedph
          </ButtonAnchor>
        }
      />

      <section className="section-y bg-pearl" aria-label="Projects">
        <div className="shell">
          <Reveal className="mb-10 flex flex-wrap items-baseline justify-between gap-4 border-b border-ink/15 pb-6">
            <p className="eyebrow text-steel">
              {projects.length} entries / {from === to ? from : `${from} to ${to}`}
            </p>
            <p className="max-w-[60ch] text-sm text-steel">
              Photographs are MSpeed&rsquo;s own, shown here at the size they were published. Vehicle and product names follow each post&rsquo;s caption.
            </p>
          </Reveal>
          <ProjectLog projects={projects} />
        </div>
      </section>

      <section className="on-dark bg-navy text-white" aria-labelledby="projects-cta">
        <div className="shell flex flex-wrap items-end justify-between gap-8 py-[clamp(3.5rem,7vw,6.5rem)]">
          <h2 id="projects-cta" className="display max-w-[16ch] text-title">
            Your car could be the next entry.
          </h2>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/contact" size="lg">
              Request a quote
            </ButtonLink>
            <ButtonLink href="/studio" variant="outline-light" size="lg">
              Launch 3D Studio
            </ButtonLink>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
