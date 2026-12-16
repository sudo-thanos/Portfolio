/**
 * Resume page — a Server Component. Skills and work history render into the
 * HTML so they are indexable.
 */

import type { Metadata } from "next";
import WorkHistory from "@/components/WorkHistory";
import SkillsGrid from "@/components/SkillsGrid";
import { BreadcrumbJsonLd, PersonJsonLd } from "@/components/JsonLd";
import { getCurrentResume, getSkills, getSocialLinks, getWorkHistory } from "@/lib/api";
import { ogImages } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
    title: "Resume & Technical Skills",
    description:
        "The technical skills, frameworks and work history of Daniel Udechukwu, a full-stack engineer with 3 years of professional experience building web applications.",
    alternates: { canonical: "/resume" },
    openGraph: {
        title: "Resume & Technical Skills — Daniel Udechukwu",
        description:
            "Technical skills, frameworks and professional work history.",
        url: "/resume",
        type: "profile",
        images: ogImages,
    },
};

export default async function Resume() {
    const [skills, workHistory, socialLinks, resume] = await Promise.all([
        getSkills(),
        getWorkHistory(),
        getSocialLinks(),
        getCurrentResume(),
    ]);

    // The API returns ascending sort_order; the timeline shows newest first.
    const timeline = [...workHistory].sort((a, b) => b.sort_order - a.sort_order);

    const resumeUrl = resume?.file_url ?? "/files/daniel_resume.pdf";

    return (
        <>
            <PersonJsonLd
                skills={skills}
                socialLinks={socialLinks}
                workHistory={timeline}
            />
            <BreadcrumbJsonLd
                items={[
                    { name: "Home", path: "/" },
                    { name: "Resume", path: "/resume" },
                ]}
            />

            <section className="page-hero proof" aria-labelledby="resume-head">
                <div className="container">
                    <div className="page-hero__grid">
                        <h1 id="resume-head">Resume</h1>
                        <div className="page-hero__aside">
                            <p className="lead">
                                Full-stack engineer with 3 years of professional
                                experience building web applications.
                            </p>
                            <a
                                href={resumeUrl}
                                download
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn--primary"
                            >
                                Download CV
                            </a>
                        </div>
                    </div>
                    <div className="page-hero__rule" aria-hidden="true" />
                </div>
            </section>

            {/* Work History Section */}
            <section className="section--s" style={{ paddingTop: "var(--space-2xl)" }} aria-labelledby="history-head">
                <div className="container">
                    <div className="head">
                        <h2 id="history-head">Work history</h2>
                    </div>
                    <WorkHistory entries={timeline} resumeUrl={resume?.file_url ?? null} />
                </div>
            </section>

            {/* Skills Section */}
            <section className="band section--s" aria-labelledby="skills-head">
                <div className="container">
                    <div className="head">
                        <h2 id="skills-head">Technical skills</h2>
                        <div className="head__aside">
                            <p className="note">
                                Frameworks, libraries, services and runtimes I
                                have experience with. I keep learning, so this
                                list may be slightly behind.
                            </p>
                        </div>
                    </div>
                    <SkillsGrid skills={skills} />
                </div>
            </section>
        </>
    );
}
