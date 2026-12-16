"use client";

import { FileText, Rocket, TrendingUp, ArrowRight } from "lucide-react";
import {
    listProjects,
    listResumes,
    listSkills,
    listWorkHistory,
} from "@/lib/db";
import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardError, { errorMessage } from "@/components/DashboardError";

type Counts = {
    projects: number;
    skills: number;
    workHistory: number;
    resumes: number;
};

export default function LabOverviewPage() {
    // null until the first fetch lands, so the row can show a loading state
    // instead of four zeros that look like real data.
    const [counts, setCounts] = useState<Counts | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchMetrics = async () => {
        try {
            const [projects, skills, work, resumes] = await Promise.all([
                listProjects(),
                listSkills(),
                listWorkHistory(),
                listResumes(),
            ]);

            setCounts({
                projects: projects.length,
                skills: skills.length,
                workHistory: work.length,
                resumes: resumes.length,
            });
        } catch (err) {
            console.error(err);
            setError(errorMessage(err));
        }
    };

    useEffect(() => {
        fetchMetrics();
    }, []);

    const labStats = [
        {
            label: "Projects",
            value: counts?.projects,
            href: "/dashboard/projects",
        },
        {
            label: "Skills",
            value: counts?.skills,
            href: "/dashboard/technical-skills",
        },
        {
            label: "Work history entries",
            value: counts?.workHistory,
            href: "/dashboard/work-history",
        },
        { label: "Resumes", value: counts?.resumes, href: "/dashboard/resume" },
    ];

    const quickActions = [
        { icon: Rocket, label: "Add a new project", href: "/dashboard/projects" },
        {
            icon: FileText,
            label: "Add to the tech stack",
            href: "/dashboard/technical-skills",
        },
        { icon: TrendingUp, label: "Update the resume", href: "/dashboard/resume" },
    ];

    return (
        <>
            <div className="app-head">
                <div>
                    <h1>Overview</h1>
                    <p>Everything the public site reads from Supabase.</p>
                </div>
                <div className="app-head__actions">
                    <Link href="/" target="_blank" className="btn btn--small">
                        View the site
                    </Link>
                </div>
            </div>

            <DashboardError message={error} onDismiss={() => setError(null)} />

            <div className="stats" aria-busy={counts === null}>
                {labStats.map((stat) => (
                    <Link key={stat.label} href={stat.href} className="stat">
                        <span className="stat__value">
                            {stat.value === undefined ? (
                                <span
                                    className="skeleton"
                                    style={{ width: "2ch", height: "1em" }}
                                    aria-label="Loading"
                                />
                            ) : (
                                stat.value
                            )}
                        </span>
                        <span className="stat__label">{stat.label}</span>
                    </Link>
                ))}
            </div>

            <div className="app-sub">
                <h2>Shortcuts</h2>
            </div>
            <ul className="records">
                {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                        <li key={action.label} className="record">
                            <span className="record__icon" aria-hidden="true">
                                <Icon />
                            </span>
                            <div className="record__main">
                                <Link href={action.href} className="link">
                                    {action.label}
                                </Link>
                            </div>
                            <ArrowRight
                                aria-hidden="true"
                                size={16}
                                style={{ color: "var(--color-muted)" }}
                            />
                        </li>
                    );
                })}
            </ul>
        </>
    );
}
