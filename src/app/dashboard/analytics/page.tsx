"use client";

import { useEffect, useMemo, useState } from "react";
import { getHitTotals, getRecentHits } from "@/lib/db";
import type { SiteHit } from "@/lib/types";

// Series colours come from the theme tokens: real visits in ink, keep-alive
// pings in the muted grey so the eye lands on the traffic that matters.
const VISIT_COLOR = "var(--color-ink)";
const PING_COLOR = "var(--color-muted)";
const DAYS_SHOWN = 14;

function dayKey(d: Date) {
    return d.toISOString().slice(0, 10);
}

function buildDayBuckets() {
    const days: { key: string; label: string; visits: number; pings: number }[] =
        [];
    const now = new Date();
    for (let i = DAYS_SHOWN - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setUTCDate(now.getUTCDate() - i);
        days.push({
            key: dayKey(d),
            label: d.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
            }),
            visits: 0,
            pings: 0,
        });
    }
    return days;
}

export default function AnalyticsPage() {
    const [hits, setHits] = useState<SiteHit[]>([]);
    const [totals, setTotals] = useState({ visits: 0, pings: 0 });
    const [loading, setLoading] = useState(true);
    const [hovered, setHovered] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Totals are aggregated in the database; only the windowed
                // rows the chart actually plots come back over the wire.
                const [totalsData, recent] = await Promise.all([
                    getHitTotals(),
                    getRecentHits(DAYS_SHOWN, 500),
                ]);

                setTotals({
                    visits: totalsData.visits,
                    pings: totalsData.pings,
                });
                setHits(recent);
            } catch (err) {
                console.error(err);
            }
            setLoading(false);
        };

        fetchData();
    }, []);

    const dayBuckets = useMemo(() => {
        const buckets = buildDayBuckets();
        const byKey = new Map(buckets.map((b) => [b.key, b]));
        for (const hit of hits) {
            const key = hit.created_at.slice(0, 10);
            const bucket = byKey.get(key);
            if (!bucket) continue;
            if (hit.type === "visit") bucket.visits += 1;
            else bucket.pings += 1;
        }
        return buckets;
    }, [hits]);

    const maxDayValue = Math.max(
        1,
        ...dayBuckets.map((d) => Math.max(d.visits, d.pings)),
    );

    const todayKey = dayKey(new Date());
    const todayBucket = dayBuckets.find((d) => d.key === todayKey);
    const todayCount = (todayBucket?.visits ?? 0) + (todayBucket?.pings ?? 0);

    const recentLog = hits.slice(0, 20);

    const statTiles = [
        { label: "Total visits", value: totals.visits },
        { label: "Total pings", value: totals.pings },
        {
            label: "Combined hits",
            value: totals.visits + totals.pings,
        },
        { label: "Today", value: todayCount },
    ];

    return (
        <>
            <div className="app-head">
                <div>
                    <h1>Analytics</h1>
                    <p>Real visits compared with keep-alive pings.</p>
                </div>
            </div>

            <div className="app-stack">
                {/* Stats */}
                <div className="stats" aria-busy={loading}>
                    {statTiles.map((stat, index) => (
                        <div key={index} className="stat">
                            <span className="stat__value">
                                {loading ? (
                                    <span
                                        className="skeleton"
                                        style={{ width: "2ch", height: "1em" }}
                                        aria-label="Loading"
                                    />
                                ) : (
                                    stat.value.toLocaleString()
                                )}
                            </span>
                            <span className="stat__label">{stat.label}</span>
                        </div>
                    ))}
                </div>

                {/* Chart */}
                <div className="panel" aria-busy={loading}>
                    <div className="panel__head">
                        <h2>Last {DAYS_SHOWN} days</h2>
                        <div
                            className="flex items-center gap-4"
                            style={{
                                fontSize: "var(--text-xs)",
                                color: "var(--color-ink-2)",
                            }}
                        >
                            <span className="flex items-center gap-1.5">
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: VISIT_COLOR }}
                                    aria-hidden="true"
                                />
                                Visits
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: PING_COLOR }}
                                    aria-hidden="true"
                                />
                                Pings
                            </span>
                        </div>
                    </div>
                    <div className="panel__body overflow-x-auto">
                        <div className="flex items-end gap-3 h-48 min-w-192 relative">
                            {dayBuckets.map((day) => (
                                <div
                                    key={day.key}
                                    className="flex-1 flex flex-col items-center gap-1 h-full justify-end relative"
                                    onMouseEnter={() => setHovered(day.key)}
                                    onMouseLeave={() => setHovered(null)}
                                >
                                    {hovered === day.key && (
                                        <div
                                            className="panel absolute bottom-full mb-2 z-10 px-3 py-2 whitespace-nowrap"
                                            style={{
                                                fontSize: "var(--text-xs)",
                                                boxShadow: "var(--shadow-sheet)",
                                            }}
                                        >
                                            <p
                                                className="mb-1"
                                                style={{
                                                    color: "var(--color-muted)",
                                                }}
                                            >
                                                {day.label}
                                            </p>
                                            <p>{day.visits} visits</p>
                                            <p
                                                style={{
                                                    color: "var(--color-ink-2)",
                                                }}
                                            >
                                                {day.pings} pings
                                            </p>
                                        </div>
                                    )}
                                    <div className="flex items-end gap-0.5 h-full w-full justify-center">
                                        <div
                                            className="w-2.5 rounded-t-sm"
                                            style={{
                                                height: `${(day.visits / maxDayValue) * 100}%`,
                                                minHeight: day.visits > 0 ? 3 : 0,
                                                backgroundColor: VISIT_COLOR,
                                            }}
                                        />
                                        <div
                                            className="w-2.5 rounded-t-sm"
                                            style={{
                                                height: `${(day.pings / maxDayValue) * 100}%`,
                                                minHeight: day.pings > 0 ? 3 : 0,
                                                backgroundColor: PING_COLOR,
                                            }}
                                        />
                                    </div>
                                    <span
                                        className="whitespace-nowrap"
                                        style={{
                                            fontSize: "var(--text-xs)",
                                            color: "var(--color-muted)",
                                        }}
                                    >
                                        {day.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Recent activity */}
                <div className="panel">
                    <div className="panel__head">
                        <h2>Recent activity</h2>
                    </div>
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Path</th>
                                    <th>Time</th>
                                </tr>
                            </thead>
                            <tbody aria-busy={loading}>
                                {loading &&
                                    Array.from({ length: 3 }).map((_, i) => (
                                        <tr key={i}>
                                            <td colSpan={3}>
                                                <span className="skeleton skeleton--line" />
                                            </td>
                                        </tr>
                                    ))}
                                {!loading && recentLog.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            style={{
                                                color: "var(--color-muted)",
                                            }}
                                        >
                                            No activity recorded yet.
                                        </td>
                                    </tr>
                                )}
                                {recentLog.map((hit) => (
                                    <tr key={hit.id}>
                                        <td>
                                            <span
                                                className={
                                                    hit.type === "visit"
                                                        ? "badge"
                                                        : "badge badge--muted"
                                                }
                                            >
                                                {hit.type === "visit"
                                                    ? "Visit"
                                                    : "Ping"}
                                            </span>
                                        </td>
                                        <td
                                            style={{
                                                color: "var(--color-ink-2)",
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {hit.path ?? (
                                                <span
                                                    style={{
                                                        color: "var(--color-muted)",
                                                    }}
                                                >
                                                    None
                                                </span>
                                            )}
                                        </td>
                                        <td
                                            className="whitespace-nowrap"
                                            style={{
                                                color: "var(--color-muted)",
                                            }}
                                        >
                                            {new Date(
                                                hit.created_at,
                                            ).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
