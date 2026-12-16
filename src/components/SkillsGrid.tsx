/**
 * The skills as a type specimen: each name set in Hedvig in a ruled cell, its
 * Simple Icons mark drawn as a mask so it takes the ink colour instead of the
 * brand's own. Presentational only; the page fetches the rows.
 */

import type { Skill } from "@/lib/types";

export default function SkillsGrid({ skills }: { skills: Skill[] }) {
    if (skills.length === 0) {
        return <p className="meta">The skills list is being updated.</p>;
    }

    return (
        <ul className="specimen">
            {skills.map(({ id, name, slug }) => (
                <li key={id} className="specimen__cell">
                    <span
                        className="specimen__icon"
                        aria-hidden="true"
                        style={
                            {
                                "--icon": `url(https://cdn.simpleicons.org/${slug})`,
                            } as React.CSSProperties
                        }
                    />
                    <span className="specimen__name">{name}</span>
                </li>
            ))}
        </ul>
    );
}
