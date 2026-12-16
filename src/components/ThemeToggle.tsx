"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

/**
 * Light/dark switch. The inline script in the root layout sets
 * <html data-theme> before first paint (saved choice, else the system's), so
 * this only reads it after mount and writes the new choice back. Both icons
 * are rendered and CSS shows the right one, so server and client markup match.
 *
 * The switch spreads from the button: a View Transition snapshots the page,
 * the new theme is applied, and the new snapshot is revealed through a circle
 * that grows from the button's centre to the farthest corner. Browsers without
 * View Transitions, and visitors who ask for reduced motion, switch at once.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
    const [theme, setTheme] = useState<Theme | null>(null);

    useEffect(() => {
        setTheme(
            document.documentElement.dataset.theme === "dark" ? "dark" : "light",
        );
    }, []);

    const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
        const root = document.documentElement;
        const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";

        const apply = () => {
            root.dataset.theme = next;
            try {
                localStorage.setItem("theme", next);
            } catch {
                // Private mode: the choice lasts for this page only.
            }
            setTheme(next);
        };

        const reduce = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        if (!document.startViewTransition || reduce) {
            apply();
            return;
        }

        // Centre of the button (keyboard presses too), and the radius that
        // reaches the farthest corner of the viewport from there.
        const box = event.currentTarget.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y),
        );

        // flushSync so the icon has flipped before the new snapshot is taken.
        const transition = document.startViewTransition(() => {
            flushSync(apply);
        });
        transition.ready.then(() => {
            root.animate(
                {
                    clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${radius}px at ${x}px ${y}px)`,
                    ],
                },
                {
                    duration: 560,
                    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
                    pseudoElement: "::view-transition-new(root)",
                },
            );
        });
    };

    return (
        <button
            type="button"
            onClick={toggle}
            className={`icon-btn theme-toggle ${className}`.trim()}
            aria-label="Dark mode"
            aria-pressed={theme === null ? undefined : theme === "dark"}
        >
            <Moon className="theme-toggle__moon" size={18} aria-hidden="true" />
            <Sun className="theme-toggle__sun" size={18} aria-hidden="true" />
        </button>
    );
}
