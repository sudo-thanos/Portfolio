/**
 * Home, a Server Component. Every fact on it comes from Supabase (the rows the
 * dashboard edits) or from siteConfig, so the page never says anything the
 * dashboard does not. Social links also feed the Person structured data as
 * `sameAs`, which is how Google ties this site to those profiles.
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PersonJsonLd } from "@/components/JsonLd";
import ScreenStrip from "@/components/ScreenStrip";
import SkillsGrid from "@/components/SkillsGrid";
import {
    getCurrentResume,
    getProjects,
    getSkills,
    getSocialLinks,
    getWorkHistory,
} from "@/lib/api";
import { stripImages } from "@/lib/screens";
import { projectTypeOf, type Project } from "@/lib/types";

export const revalidate = 300;

const CONTACT_EMAIL = "danieludechukwu117@gmail.com";

export const metadata: Metadata = {
    alternates: { canonical: "/" },
};

export default async function Home() {
    const [socialLinks, skills, workHistory, resume, projects] =
        await Promise.all([
            getSocialLinks(),
            getSkills(),
            getWorkHistory(),
            getCurrentResume(),
            getProjects(),
        ]);

    const timeline = [...workHistory].sort((a, b) => b.sort_order - a.sort_order);
    const resumeUrl = resume?.file_url ?? "/files/daniel_resume.pdf";

    // Featured projects lead, then the dashboard's own order; only projects
    // with a screenshot, since the bento is pictures.
    const shown = [...projects]
        .filter((project) => project.thumbnail_url)
        .sort((a, b) => Number(b.featured) - Number(a.featured))
        .slice(0, 6);
    const clientCount = projects.filter(
        (project) => projectTypeOf(project) === "client",
    ).length;

    return (
        <>
            <PersonJsonLd
                socialLinks={socialLinks}
                skills={skills}
                workHistory={timeline}
            />

            <section className="hero proof" aria-labelledby="hero-name">
                <div className="container">
                    <figure className="hero__figure">
                    <figcaption className="hero__strip label">
                        <span>Full-stack engineer</span>
                        <span>Abuja, Nigeria</span>
                    </figcaption>
                    <div className="hero__mark crop">
                        <h1 id="hero-name" className="hero__name">
                            Daniel Udechukwu
                        </h1>
                    </div>
                    </figure>

                    <div className="hero__foot">
                        <div className="hero__summary">
                            <p className="lead">
                                I build fast, accessible web applications
                                with React, Next.js and TypeScript, and ship
                                them with Docker and Kubernetes.
                            </p>
                            <p>
                                Currently the lead frontend engineer at{" "}
                                <a
                                    href="https://asteriskrd.tech"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="link"
                                >
                                    AsteriskRD Inc.
                                </a>
                                {clientCount > 0 &&
                                    ` ${clientCount} client sites in production.`}
                            </p>
                        </div>
                        <div className="hero__actions">
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="btn btn--primary"
                            >
                                Email me
                            </a>
                            <a
                                href={resumeUrl}
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="btn"
                            >
                                Download CV
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {shown.length > 0 && (
                <section className="section--s" aria-labelledby="work-head">
                    <div className="container">
                        <div className="head">
                            <h2 id="work-head">Sites in production</h2>
                            <div className="head__aside">
                                <p className="lead">
                                    Built for clients and teams, shipped,
                                    maintained and used every day.
                                </p>
                            </div>
                        </div>

                        <div className="bento">
                            {shown.map((project, index) => (
                                <WorkTile
                                    key={project.id}
                                    project={project}
                                    lead={index === 0}
                                />
                            ))}
                        </div>

                        <p className="bento__more">
                            <Link href="/projects" className="link">
                                See all {projects.length} projects
                            </Link>
                        </p>
                    </div>
                </section>
            )}

            {timeline.length > 0 && (
                <section className="section" aria-labelledby="now-head">
                    <div className="container split">
                        <div className="split__head">
                            <h2 id="now-head">Where I work</h2>
                            <p className="note">
                                When I&apos;m not shipping code, I mentor
                                developers and lead teams at{" "}
                                <Link href="https://asteriskrd.tech" className="link">
                                    AsteriskRD
                                </Link>
                                .
                            </p>
                            <Link href="/resume" className="link">
                                Read the full work history
                            </Link>
                        </div>
                        <ol className="split__body rows set">
                            {timeline.slice(0, 4).map((entry) => (
                                <li key={entry.id} className="row">
                                    <div>
                                        <h3>{entry.role}</h3>
                                        <p className="meta">
                                            {entry.company}, {entry.location}
                                        </p>
                                    </div>
                                    <p className="row__period">{entry.period}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>
            )}

            <section className="band section--s" aria-labelledby="stack-head">
                <div className="container">
                    <div className="head">
                        <h2 id="stack-head">What I build with</h2>
                        <div className="head__aside">
                            <p className="note">
                                Frameworks, libraries, services and runtimes I
                                have experience with.
                            </p>
                        </div>
                    </div>
                    <SkillsGrid skills={skills} />
                </div>
            </section>

            <section className="ink section" aria-labelledby="write-head">
                <div className="container split">
                    <div className="split__head">
                        <h2 id="write-head">Write to me</h2>
                        <p className="note">
                            Abuja, Nigeria. I usually respond right away on
                            business days.
                        </p>
                    </div>
                    <div className="split__body">
                        <a
                            href={`mailto:${CONTACT_EMAIL}`}
                            className="write__email link"
                        >
                            {CONTACT_EMAIL}
                        </a>
                        {socialLinks.length > 0 && (
                            <ul className="write__list" style={{ marginTop: "var(--space-xl)" }}>
                                {socialLinks.map(({ id, platform, url }) => (
                                    <li key={id}>
                                        <Link
                                            href={url}
                                            className="link"
                                            target="_blank"
                                            rel="noopener noreferrer me"
                                        >
                                            {platform}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}

/** One bento tile: the site's screenshot, its name and its kind. */
function WorkTile({ project, lead }: { project: Project; lead: boolean }) {
    const { title, tag, live_url, thumbnail_url } = project;
    const screens = stripImages(project);

    // An app tile scrolls, so it cannot be one big link (a swipe would turn
    // into a click): the title carries the link instead.
    if (screens) {
        return (
            <article className="tile">
                <figure className="shot" data-kind="product">
                    <ScreenStrip
                        images={screens}
                        title={title}
                        sizes={lead ? "(min-width: 60rem) 280px, 45vw" : "(min-width: 60rem) 160px, 45vw"}
                        priority={lead}
                    />
                </figure>
                <div className="tile__cap">
                    <h3>
                        {live_url ? (
                            <a
                                href={live_url}
                                className="tile__link"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${title}, opens in a new tab`}
                            >
                                {title}
                            </a>
                        ) : (
                            title
                        )}
                    </h3>
                    <span className="label">{tag}</span>
                </div>
            </article>
        );
    }

    const body = (
        <>
            <figure className="shot" data-kind="product">
                <Image
                    src={thumbnail_url}
                    alt={`Screenshot of the ${title} website`}
                    fill
                    sizes={lead ? "(min-width: 60rem) 58vw, 100vw" : "(min-width: 60rem) 42vw, 100vw"}
                    priority={lead}
                />
            </figure>
            <div className="tile__cap">
                <h3>{title}</h3>
                <span className="label">{tag}</span>
            </div>
        </>
    );

    return live_url ? (
        <a
            href={live_url}
            className="tile"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${title}, open the live site in a new tab`}
        >
            {body}
        </a>
    ) : (
        <article className="tile">{body}</article>
    );
}
