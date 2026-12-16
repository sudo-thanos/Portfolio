"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProjectCard from "./ProjectCard";
import { usePanelVisible } from "./ProjectsTabs";
import type { Project } from "@/lib/types";

/**
 * Mobile-only carousel. Projects arrive as props from the server, so the cards
 * are present in the server-rendered HTML — the interactivity is progressive.
 */
export default function ProjectsCarousel({ projects }: { projects: Project[] }) {
    const [emblaRef, emblaApi] = useEmblaCarousel({
        align: "start",
        containScroll: "trimSnaps",
        // A swipe on an app's screenshot row scrolls the row, not the carousel.
        watchDrag: (_api, event) =>
            !(event.target instanceof Element && event.target.closest(".strip")),
    });
    const [canScrollPrev, setCanScrollPrev] = useState(false);
    const [canScrollNext, setCanScrollNext] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);

    const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
    const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
    const scrollTo = useCallback(
        (index: number) => emblaApi?.scrollTo(index),
        [emblaApi],
    );

    const onSelect = useCallback(() => {
        if (!emblaApi) return;
        setSelectedIndex(emblaApi.selectedScrollSnap());
        setCanScrollPrev(emblaApi.canScrollPrev());
        setCanScrollNext(emblaApi.canScrollNext());
    }, [emblaApi]);

    useEffect(() => {
        if (!emblaApi) return;
        onSelect();
        emblaApi.on("select", onSelect);
        emblaApi.on("reInit", onSelect);
    }, [emblaApi, onSelect]);

    // A carousel inside an inactive tab panel is display:none, so embla measures
    // every slide as zero-width and the arrows and dots come out wrong. Re-measure
    // the moment the panel is shown. Outside a tabbed page this is always true
    // and the effect is a no-op after the first run.
    const visible = usePanelVisible();
    useEffect(() => {
        if (visible) emblaApi?.reInit();
    }, [visible, emblaApi]);

    return (
        <div className="carousel">
            <div className="carousel__viewport" ref={emblaRef}>
                <div className="carousel__track">
                    {projects.map((project) => (
                        <div key={project.id} className="carousel__slide">
                            <ProjectCard project={project} />
                        </div>
                    ))}
                </div>
            </div>

            <div className="carousel__controls">
                <button
                    type="button"
                    onClick={scrollPrev}
                    disabled={!canScrollPrev}
                    aria-label="Previous project"
                    className="icon-btn"
                >
                    <ChevronLeft size={20} aria-hidden="true" />
                </button>

                <div className="carousel__dots">
                    {projects.map((project, index) => (
                        <button
                            key={project.id}
                            type="button"
                            onClick={() => scrollTo(index)}
                            aria-label={`Go to ${project.title}`}
                            aria-current={index === selectedIndex}
                            className="carousel__dot"
                        />
                    ))}
                </div>

                <button
                    type="button"
                    onClick={scrollNext}
                    disabled={!canScrollNext}
                    aria-label="Next project"
                    className="icon-btn"
                >
                    <ChevronRight size={20} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
