/**
 * One titled group of projects — the carousel on mobile, a two-column grid on
 * desktop. A Server Component, so the cards themselves are in the HTML; only
 * the carousel's controls hydrate.
 */

import ProjectCard from "./ProjectCard";
import ProjectsCarousel from "./ProjectsCarousel";
import type { Project } from "@/lib/types";

export default function ProjectSection({
    id,
    heading,
    blurb,
    projects,
    /**
     * "panel" is the tabbed layout: the tab itself is the visible heading and
     * carries the count, so repeating both here would just be noise. The h2
     * stays in the markup for document structure and search results — only its
     * presentation changes.
     */
    variant = "standalone",
}: {
    id: string;
    heading: string;
    blurb: string;
    projects: Project[];
    variant?: "standalone" | "panel";
}) {
    const headingId = `${id}-projects`;
    const inPanel = variant === "panel";

    return (
        <section aria-labelledby={headingId}>
            <div className="projects__blurb">
                <h2
                    id={headingId}
                    className={inPanel ? "visually-hidden" : undefined}
                    style={inPanel ? undefined : { marginBottom: "var(--space-md)" }}
                >
                    {heading}
                    {!inPanel && <span className="visually-hidden">, {projects.length}</span>}
                </h2>
                <p className="lead">{blurb}</p>
            </div>

            <ProjectsCarousel projects={projects} />

            {/* Desktop grid: two columns, the screenshots large */}
            <div className="projects__grid">
                {projects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                ))}
            </div>
        </section>
    );
}
