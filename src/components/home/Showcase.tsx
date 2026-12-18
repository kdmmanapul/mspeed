import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ButtonLink } from "@/components/ui/Button";
import { Filmstrip } from "@/components/ui/Filmstrip";
import { featuredProjects, projects } from "@/content/projects";

/** Recent work, taken from MSpeed's own posts. No staged or invented projects. */
export function Showcase() {
  return (
    <section className="section-y overflow-hidden bg-pearl" aria-labelledby="showcase-title">
      <div className="shell grid-12 items-end gap-y-8 pb-[clamp(2.5rem,5vw,4.5rem)]">
        <div className="col-span-12 lg:col-span-8">
          <p className="eyebrow mb-6 flex items-center gap-2.5 text-electric">
            <span aria-hidden="true" className="size-1.5 bg-electric" />
            Project log
          </p>
          <SplitReveal as="h2" id="showcase-title" className="display text-display">
            Fresh from the bay.
          </SplitReveal>
        </div>
        <Reveal className="col-span-12 flex flex-col items-start gap-6 lg:col-span-4 lg:items-end lg:text-right">
          <p className="max-w-[38ch] text-slate">
            Cars MSpeed has posted from its own bays, with the film or coating named in each post. {projects.length} recent entries.
          </p>
          <ButtonLink href="/projects" variant="outline">
            See the full log
          </ButtonLink>
        </Reveal>
      </div>

      <Filmstrip label="Recent projects">
        {featuredProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            sizes="(min-width: 64rem) 24rem, 72vw"
            className="w-[72vw] shrink-0 snap-start sm:w-[22rem] lg:w-[24rem]"
          />
        ))}
      </Filmstrip>
    </section>
  );
}
