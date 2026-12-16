"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Menu,
    X,
    Search,
    House,
    LogOut,
    Braces,
    FolderClock,
    FileUser,
    Terminal,
    Rss,
    Activity,
    ExternalLink,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

const navItems = [
    { icon: House, label: "Overview", href: "/dashboard", disabled: false },
    {
        icon: Activity,
        label: "Analytics",
        href: "/dashboard/analytics",
        disabled: false,
    },
    {
        icon: Braces,
        label: "Projects",
        href: "/dashboard/projects",
        disabled: false,
    },
    {
        icon: FolderClock,
        label: "Work history",
        href: "/dashboard/work-history",
        disabled: false,
    },
    {
        icon: FileUser,
        label: "Resume",
        href: "/dashboard/resume",
        disabled: false,
    },
    {
        icon: Terminal,
        label: "Technical skills",
        href: "/dashboard/technical-skills",
        disabled: false,
    },
    {
        icon: Rss,
        label: "Social links",
        href: "/dashboard/social-links",
        disabled: false,
    },
    { icon: Search, label: "SEO settings", href: "#", disabled: true },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();
    const { logout, user } = useAuth();

    // Escape closes the sidebar sheet on small screens.
    useEffect(() => {
        if (!sidebarOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSidebarOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [sidebarOpen]);

    const current =
        navItems.find((item) => item.href === pathname)?.label || "Dashboard";
    const initials = (user?.email ?? "Admin").slice(0, 2).toUpperCase();

    return (
        <div className="app">
            {sidebarOpen && (
                <button
                    type="button"
                    className="app__scrim"
                    aria-label="Close menu"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside
                id="app-side"
                className="app__side"
                data-open={sidebarOpen}
                aria-label="Dashboard"
            >
                <div className="app__brandbar">
                    <Link href="/dashboard" className="app__brand" aria-label="Dashboard overview">
                        <Logo />
                    </Link>
                    <button
                        type="button"
                        className="icon-btn icon-btn--xs icon-btn--quiet app__close"
                        aria-label="Close menu"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X aria-hidden="true" />
                    </button>
                </div>

                <nav className="app__nav" aria-label="Dashboard sections">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        if (item.disabled) {
                            return (
                                <span
                                    key={item.label}
                                    className="app__navlink"
                                    aria-disabled="true"
                                >
                                    <Icon aria-hidden="true" />
                                    {item.label}
                                    <span className="app__soon">Soon</span>
                                </span>
                            );
                        }

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className="app__navlink"
                                aria-current={isActive ? "page" : undefined}
                            >
                                <Icon aria-hidden="true" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="app__side-foot">
                    <Link href="/" className="app__navlink" target="_blank">
                        <ExternalLink aria-hidden="true" />
                        View the site
                    </Link>
                    <button
                        type="button"
                        onClick={logout}
                        className="app__navlink"
                    >
                        <LogOut aria-hidden="true" />
                        Log out
                    </button>
                </div>
            </aside>

            <div className="app__main">
                <header className="app__bar">
                    <button
                        type="button"
                        className="icon-btn app__toggle"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open menu"
                        aria-expanded={sidebarOpen}
                        aria-controls="app-side"
                    >
                        <Menu aria-hidden="true" size={18} />
                    </button>

                    <p className="app__crumb">
                        Dashboard / <strong>{current}</strong>
                    </p>

                    <ThemeToggle />

                    <div className="app__user">
                        <span className="app__user-name">
                            {user?.email ?? "Admin"}
                        </span>
                        <span className="app__avatar" aria-hidden="true">
                            {initials}
                        </span>
                    </div>
                </header>

                <main id="main" className="app__content" tabIndex={-1}>
                    {children}
                </main>
            </div>
        </div>
    );
}
