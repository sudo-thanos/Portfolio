/** Helpers for projects that show a row of app screenshots (see ScreenStrip). */

/** The thumbnail plus any extra screenshots, or null for a one-image project. */
export function stripImages(project: {
    thumbnail_url: string;
    screenshots?: string[] | null;
}): string[] | null {
    const extra = (project.screenshots ?? []).filter(Boolean);
    if (extra.length === 0) return null;
    return [project.thumbnail_url, ...extra].filter(Boolean);
}

/** Store links get "Get the app"; anything else is a website. */
export function isStoreLink(url: string): boolean {
    try {
        const host = new URL(url).hostname;
        return host === "apps.apple.com" || host === "play.google.com";
    } catch {
        return false;
    }
}
