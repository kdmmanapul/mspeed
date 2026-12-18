"use client";

import { useState } from "react";
import type { Project } from "@/content/projects";
import { services, type ServiceSlug } from "@/content/services";
import { cn } from "@/lib/cn";
import { ProjectCard } from "./ProjectCard";

/** The project log with a filter for each service that has entries. */
export function ProjectLog({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<ServiceSlug | "all">("all");

  const available = services.filter((service) => projects.some((project) => project.service === service.slug));
  const shown = filter === "all" ? projects : projects.filter((project) => project.service === filter);
  const options: { id: ServiceSlug | "all"; label: string; count: number }[] = [
    { id: "all", label: "All work", count: projects.length },
    ...available.map((service) => ({
      id: service.slug,
      label: service.shortName,
      count: projects.filter((project) => project.service === service.slug).length,
    })),
  ];

  return (
    <div>
      <div role="group" aria-label="Filter projects by service" className="flex flex-wrap gap-2 pb-10">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={filter === option.id}
            onClick={() => setFilter(option.id)}
            className={cn(
              "flex h-11 items-center gap-3 px-4 text-[0.9rem] font-medium transition-colors duration-300",
              filter === option.id ? "bg-ink text-white" : "bg-white text-ink shadow-[inset_0_0_0_1px_rgb(7_15_32/0.16)] hover:shadow-[inset_0_0_0_1px_rgb(7_15_32/0.5)]",
            )}
          >
            {option.label}
            <span className={cn("eyebrow", filter === option.id ? "text-sky" : "text-steel")}>{String(option.count).padStart(2, "0")}</span>
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {shown.length} {shown.length === 1 ? "project" : "projects"}
      </p>

      <ul className="grid grid-cols-2 gap-x-[clamp(1rem,2vw,2rem)] gap-y-12 md:grid-cols-3 xl:grid-cols-4">
        {shown.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} as="h2" sizes="(min-width: 80rem) 23vw, (min-width: 48rem) 31vw, 46vw" />
          </li>
        ))}
      </ul>
    </div>
  );
}
