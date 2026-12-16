/**
 * Work history as a ledger. Presentational only: data is fetched on the server
 * by the page and passed in, so every entry is in the initial HTML.
 *
 * Entries must arrive newest-first: index 0 is marked as the latest.
 */

import type { WorkHistoryEntry } from "@/lib/types";

export default function WorkHistory({
    entries,
    resumeUrl,
}: {
    entries: WorkHistoryEntry[];
    resumeUrl?: string | null;
}) {
    return (
        <div>
            {/* Download line */}
            <p className="note" style={{ marginBottom: "var(--space-xl)" }}>
                A summary of my past employment experience. You can also{" "}
                <a
                    href={resumeUrl ?? "/files/daniel_resume.pdf"}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="link"
                >
                    download my resume
                </a>
                .
            </p>

            {entries.length === 0 ? (
                <p className="note">Work history is being updated.</p>
            ) : (
                <ol className="ledger set">
                    {entries.map((item, index) => {
                        const {
                            id,
                            role,
                            company,
                            location,
                            type,
                            period,
                            description,
                        } = item;

                        return (
                            <li key={id} className="entry">
                                <div className="entry__when">
                                    <p className="row__period">{period}</p>
                                    <p className="label">
                                        {index === 0 ? `${type}, latest` : type}
                                    </p>
                                </div>
                                <div className="entry__what">
                                    <h3>{role}</h3>
                                    <p className="meta">
                                        {company}, {location}
                                    </p>
                                    {description.length > 0 && (
                                        <ul className="entry__points">
                                            {description.map((point, i) => (
                                                <li key={i}>{point}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}
