import Image from "next/image";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { Project } from "@/content/projects";
import { getService } from "@/content/services";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

interface ProjectCardProps {
  project: Project;
  sizes: string;
  className?: string;
  ratio?: string;
  /** Heading level, so the card fits the outline of the page it is on. */
  as?: "h2" | "h3";
}

/**
 * One entry from the project log. It links to the post MSpeed published, which
 * is the source of the photograph and of every detail printed here.
 */
export function ProjectCard({ project, sizes, className, ratio = "aspect-square", as: Heading = "h3" }: ProjectCardProps) {
  const service = getService(project.service);

  return (
    <article className={cn("group", className)}>
      <a
        href={project.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${project.vehicle}: ${project.product}. View the post on Instagram`}
        className="block"
      >
        <div className={cn("relative overflow-hidden bg-navy", ratio)}>
          <Image
            src={project.image}
            alt={`${project.vehicle} at MSpeed`}
            fill
            sizes={sizes}
            placeholder="blur"
            className="object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.05] group-focus-visible:scale-[1.05]"
          />
          {service ? <span className="eyebrow absolute left-3 top-3 bg-ink/80 px-2.5 py-2 text-white">{service.shortName}</span> : null}
          <span className="eyebrow absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-electric px-3 py-3 text-white transition-transform duration-700 ease-expo group-hover:translate-y-0 group-focus-visible:translate-y-0">
            View the post
            <ArrowUpRight size={13} />
          </span>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <Heading className="wide text-[1.02rem] font-bold uppercase leading-tight tracking-[-0.01em]">{project.vehicle}</Heading>
          <time dateTime={project.date} className="eyebrow shrink-0 text-steel">
            {formatDate(project.date)}
          </time>
        </div>
        <p className="mt-1.5 text-sm text-steel">{project.product}</p>
      </a>
    </article>
  );
}
