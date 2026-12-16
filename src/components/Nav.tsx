"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

interface NavTypes {
    id: number;
    navItem: string;
    path: string;
}

const socialItems = [
    { id: "github", label: "GitHub", href: "https://github.com/sudo-thanos" },
    {
        id: "linkedin",
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/udechukwudc/",
    },
];

/**
 * Edge-aligned bar: the wordmark at one edge, the destinations at the other.
 * Under 52rem the wordmark becomes the monogram and the links move into a
 * sheet, using the same open/close state the old menu had.
 */
export default function Navigation() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();

    const navItems: NavTypes[] = [
        {
            id: 3,
            navItem: "Projects",
            path: "/projects",
        },
        {
            id: 1,
            navItem: "Resume",
            path: "/resume",
        },
        {
            id: 2,
            navItem: "Contact",
            path: "/contact",
        },
    ];

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    // Escape closes the sheet, as it would any dialog.
    useEffect(() => {
        if (!isMenuOpen) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsMenuOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isMenuOpen]);

    const isCurrent = (path: string) =>
        pathname === path || pathname.startsWith(`${path}/`);

    return (
        <header className="nav proof">
            <nav aria-label="Main" className="container nav__bar">
                <Link href="/" className="nav__home" aria-label="Daniel Udechukwu, home">
                    <Logo variant="animated" className="nav__mark" />
                </Link>

                {/* Desktop Navigation */}
                <div className="nav__links">
                    <div className="nav__group">
                        {navItems.map(({ id, navItem, path }) => (
                            <Link
                                key={id}
                                href={path}
                                className="nav__link"
                                aria-current={isCurrent(path) ? "page" : undefined}
                            >
                                {navItem}
                            </Link>
                        ))}
                    </div>
                    <div className="nav__group">
                        <Link
                            href="https://github.com/sudo-thanos"
                            className="nav__link nav__link--quiet"
                            rel="noopener noreferrer me"
                        >
                            GitHub
                        </Link>
                        <Link
                            href="https://www.linkedin.com/in/udechukwudc/"
                            className="nav__link nav__link--quiet"
                            rel="noopener noreferrer me"
                        >
                            LinkedIn
                        </Link>
                    </div>
                </div>

                <ThemeToggle className="nav__theme" />

                <button
                    type="button"
                    className="nav__toggle btn btn--small"
                    onClick={toggleMenu}
                    aria-label="Toggle menu"
                    aria-expanded={isMenuOpen}
                    aria-controls="nav-sheet"
                >
                    <Menu size={16} aria-hidden="true" />
                    Menu
                </button>
            </nav>

            {/* Mobile Menu Overlay */}
            <div
                className="nav__scrim"
                data-open={isMenuOpen}
                onClick={closeMenu}
                aria-hidden="true"
            />

            {/* Mobile Menu */}
            <div
                id="nav-sheet"
                className="nav__sheet"
                data-open={isMenuOpen}
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
            >
                <div className="sheet__head">
                    <Logo className="sheet__mark" />
                    <button
                        type="button"
                        className="icon-btn"
                        onClick={closeMenu}
                        aria-label="Close menu"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                {/* Mobile Navigation Items */}
                <div className="sheet__links">
                    <Link
                        href="/"
                        onClick={closeMenu}
                        className="sheet__link"
                        aria-current={pathname === "/" ? "page" : undefined}
                    >
                        Home
                    </Link>
                    {navItems.map(({ id, navItem, path }) => (
                        <Link
                            key={id}
                            href={path}
                            onClick={closeMenu}
                            className="sheet__link"
                            aria-current={isCurrent(path) ? "page" : undefined}
                        >
                            {navItem}
                        </Link>
                    ))}
                </div>

                {/* Mobile Social Links */}
                <div className="sheet__social">
                    {socialItems.map(({ id, label, href }) => (
                        <Link
                            key={id}
                            href={href}
                            className="link"
                            rel="noopener noreferrer me"
                        >
                            {label}
                        </Link>
                    ))}
                </div>
            </div>
        </header>
    );
}
