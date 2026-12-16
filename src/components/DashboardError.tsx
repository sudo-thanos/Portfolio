"use client";

import { X } from "lucide-react";

/**
 * Dashboard error banner.
 *
 * Every write in here used to fail into console.error, which meant a rejected
 * edit looked exactly like a saved one: the modal closed, the list refetched,
 * and the change simply wasn't there. Failures belong on screen.
 */
export default function DashboardError({
    message,
    onDismiss,
}: {
    message: string | null;
    onDismiss: () => void;
}) {
    if (!message) return null;

    return (
        <div role="alert" className="alert alert--error">
            <p>
                <strong>Something went wrong.</strong> {message}
            </p>
            <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss error"
                className="icon-btn icon-btn--xs icon-btn--quiet"
            >
                <X aria-hidden="true" />
            </button>
        </div>
    );
}

/** Whatever a thrown value is, get something worth showing a human. */
export function errorMessage(err: unknown): string {
    if (err instanceof Error && err.message) return err.message;
    if (typeof err === "string" && err) return err;
    return "Something went wrong. Check the browser console for details.";
}
