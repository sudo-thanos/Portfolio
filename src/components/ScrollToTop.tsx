"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/** How far down the page the button appears, in pixels. */
const THRESHOLD = 600;

/**
 * Back-to-top button for the long pages (projects, resume).
 *
 * Hidden until you are far enough down that scrolling back is actually tedious,
 * and never rendered for a keyboard or screen-reader user as a surprise — it is
 * a real button, last in the tab order, that moves focus to the top of the page
 * rather than only moving the viewport.
 */
export default function ScrollToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > THRESHOLD);
        onScroll();
        // passive: this listener never calls preventDefault, and saying so keeps
        // it off the main scroll path.
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const toTop = () => {
        // Honour a reduced-motion preference — a long smooth scroll is exactly
        // the kind of motion that setting exists to suppress.
        const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });

        // Scrolling alone leaves focus stranded at the bottom, so the next Tab
        // would drop the user back where they started.
        document.getElementById("main")?.focus({ preventScroll: true });
    };

    return (
        <button
            type="button"
            onClick={toTop}
            aria-label="Back to top"
            // Kept mounted so it can animate, and hidden from assistive tech and
            // the tab order while it is off-screen.
            aria-hidden={!visible}
            tabIndex={visible ? 0 : -1}
            data-visible={visible}
            className="to-top icon-btn"
        >
            <ArrowUp size={20} aria-hidden="true" />
        </button>
    );
}
