/**
 * Which projects the homepage shows, and in what order. The homepage and the
 * dashboard both use this, so the dashboard's "Homepage" list always matches
 * the live page.
 */

import type { Project } from "./types";

/** The bento has six tiles; the first is the big one. */
export const HOMEPAGE_TILES = 6;

/**
 * Featured projects in their homepage order. Projects arrive in sort_order,
 * which breaks ties and places any without a homepage position yet at the end.
 */
export function featuredInOrder(projects: Project[]): Project[] {
    const last = Number.MAX_SAFE_INTEGER;
    return projects
        .map((project, index) => ({ project, index }))
        .filter(({ project }) => project.featured)
        .sort(
            (a, b) =>
                (a.project.featured_order ?? last) -
                    (b.project.featured_order ?? last) || a.index - b.index,
        )
        .map(({ project }) => project);
}

/**
 * The homepage tiles: featured projects first, in their homepage order, then
 * the rest in the projects-page order. Only visible projects with a
 * screenshot, since the tiles are pictures.
 */
export function homepageProjects(projects: Project[]): Project[] {
    const eligible = projects.filter(
        (project) => !project.hidden && project.thumbnail_url,
    );
    return [
        ...featuredInOrder(eligible),
        ...eligible.filter((project) => !project.featured),
    ].slice(0, HOMEPAGE_TILES);
}
