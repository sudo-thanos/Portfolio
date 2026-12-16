/**
 * Projects page — a Server Component. The project list is fetched on the server
 * and rendered into the HTML, so crawlers see the actual content.
 *
 * Projects are shown in two sections, client and personal, because they answer
 * different questions: one is evidence of shipped production work, the other is
 * evidence of what I build unprompted.
 */

import type { Metadata } from "next";
import ProjectSection from "@/components/ProjectSection";
import ProjectsTabs from "@/components/ProjectsTabs";
import { BreadcrumbJsonLd, ProjectsJsonLd } from "@/components/JsonLd";
import { getProjectsByType } from "@/lib/api";
import { PROJECT_TYPES, PROJECT_TYPE_META } from "@/lib/types";
import { ogImages } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
    title: "Projects",
    description:
        "Client and personal projects by Daniel Udechukwu: web applications built with React, Next.js, TypeScript and modern web tooling.",
    alternates: { canonical: "/projects" },
    openGraph: {
        title: "Projects — Daniel Udechukwu",
        description:
            "Client and personal projects built with React, Next.js and TypeScript.",
        url: "/projects",
        type: "website",
        images: ogImages,
    },
};

export default async function Projects() {
    const grouped = await getProjectsByType();
    const sections = PROJECT_TYPES.map((type) => ({
        type,
        meta: PROJECT_TYPE_META[type],
        projects: grouped[type],
    })).filter(({ projects }) => projects.length > 0);

    const all = sections.flatMap(({ projects }) => projects);

    return (
        <>
            <ProjectsJsonLd projects={all} />
            <BreadcrumbJsonLd
                items={[
                    { name: "Home", path: "/" },
                    { name: "Projects", path: "/projects" },
                ]}
            />

            <section className="page-hero proof" aria-labelledby="projects-head">
                <div className="container">
                    <div className="page-hero__grid">
                        <h1 id="projects-head">Projects</h1>
                        <div className="page-hero__aside">
                            <p className="lead">
                                Web applications I have built in the React
                                ecosystem, for clients and for myself.
                            </p>
                        </div>
                    </div>
                    <div className="page-hero__rule" aria-hidden="true" />
                </div>
            </section>

            <section className="section--s" style={{ paddingTop: "var(--space-2xl)" }}>
                <div className="container">
            {sections.length === 0 ? (
                <p className="note">
                    Projects are being updated. Check back shortly.
                </p>
            ) : sections.length === 1 ? (
                // A tablist with one tab is just a label — show the section plain
                // until there is something to toggle to.
                <ProjectSection
                    id={sections[0].type}
                    heading={sections[0].meta.heading}
                    blurb={sections[0].meta.blurb}
                    projects={sections[0].projects}
                />
            ) : (
                <ProjectsTabs
                    tabs={sections.map(({ type, meta, projects }) => ({
                        id: type,
                        label: meta.label,
                        count: projects.length,
                    }))}
                    panels={sections.map(({ type, meta, projects }) => (
                        <ProjectSection
                            key={type}
                            id={type}
                            heading={meta.heading}
                            blurb={meta.blurb}
                            projects={projects}
                            variant="panel"
                        />
                    ))}
                />
            )}
                </div>
            </section>
        </>
    );
}
