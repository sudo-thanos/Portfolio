"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * A row of app screens that scrolls sideways, App Store style: each swipe
 * snaps to a screen, the next one peeks in from the edge, and buttons do the
 * scrolling for mouse and keyboard users. When every screen fits, the row is
 * centred and the buttons stay hidden.
 */
export default function ScreenStrip({
    images,
    title,
    sizes,
    priority = false,
}: {
    images: string[];
    title: string;
    sizes: string;
    priority?: boolean;
}) {
    const track = useRef<HTMLDivElement>(null);
    const [edges, setEdges] = useState({ start: true, end: true });
    // Each screen is drawn as tall as the row, so it is drawn the row's height
    // times its own shape wide (a screen wider than the row is drawn that wide
    // and then cropped). Each image asks the optimizer for a file that wide:
    // a wide website screenshot gets a big file, a phone screen a small one.
    // Until an image loads, assume a phone screen.
    const [rowHeight, setRowHeight] = useState(0);
    const [shapes, setShapes] = useState<Record<string, number>>({});

    const measure = useCallback(() => {
        const el = track.current;
        if (!el) return;
        setRowHeight(el.clientHeight);
        setEdges({
            start: el.scrollLeft <= 1,
            end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
        });
    }, []);

    useEffect(() => {
        const el = track.current;
        if (!el) return;
        measure();
        const resize = new ResizeObserver(measure);
        resize.observe(el);
        return () => resize.disconnect();
    }, [measure, images]);

    // One screenshot per click: go to the next (or previous) screen's snap
    // point rather than a fixed distance, which could skip several screens.
    const scroll = (direction: -1 | 1) => {
        const el = track.current;
        if (!el) return;
        const box = el.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
        const stops = Array.from(el.children).map(
            (item) =>
                el.scrollLeft + item.getBoundingClientRect().left - box.left - pad,
        );
        const at = el.scrollLeft;
        const end = el.scrollWidth - el.clientWidth;
        const target =
            direction === 1
                ? stops.find((x) => x > at + 2)
                : [...stops].reverse().find((x) => x < at - 2);
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollTo({
            // Never past the end: once the rest fits, the last step lands there.
            left: Math.min(target ?? (direction === 1 ? end : 0), end),
            behavior: still ? "auto" : "smooth",
        });
    };

    const overflows = !(edges.start && edges.end);

    return (
        <div className="strip">
            <div
                ref={track}
                className="strip__track"
                onScroll={measure}
                tabIndex={overflows ? 0 : -1}
                role="region"
                aria-label={`${title} screenshots`}
            >
                {images.map((src, i) => (
                    <Image
                        key={src}
                        src={src}
                        width={480}
                        height={1040}
                        sizes={
                            rowHeight > 0
                                ? `${Math.ceil(rowHeight * (shapes[src] ?? 0.5))}px`
                                : sizes
                        }
                        onLoad={(e) => {
                            const img = e.currentTarget;
                            if (!img.naturalHeight) return;
                            const shape = img.naturalWidth / img.naturalHeight;
                            setShapes((known) =>
                                known[src] === shape
                                    ? known
                                    : { ...known, [src]: shape },
                            );
                            measure();
                        }}
                        priority={priority && i === 0}
                        alt={`${title}, screen ${i + 1} of ${images.length}`}
                        draggable={false}
                    />
                ))}
            </div>
            {overflows && (
                <div className="strip__nav">
                    <button
                        type="button"
                        className="icon-btn"
                        aria-label="Previous screenshots"
                        onClick={() => scroll(-1)}
                        disabled={edges.start}
                    >
                        <ChevronLeft aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="icon-btn"
                        aria-label="Next screenshots"
                        onClick={() => scroll(1)}
                        disabled={edges.end}
                    >
                        <ChevronRight aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
}
