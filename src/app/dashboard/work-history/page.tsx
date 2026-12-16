"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Plus, X } from "lucide-react";
import DashboardError, { errorMessage } from "@/components/DashboardError";
import {
    createWorkHistory,
    deleteWorkHistory,
    listWorkHistory,
    reorderWorkHistory,
    updateWorkHistory,
} from "@/lib/db";

interface WorkHistory {
    id: string;
    role: string;
    company: string;
    location: string;
    type: string;
    period: string;
    description: string[];
    sort_order: number;
}

const WORK_TYPES = [
    "Full-Time",
    "Part-Time",
    "Contract",
    "Internship",
    "Volunteer",
    "Freelance",
];

// Stored values stay as they are ("Full-Time"); only the label is sentence case.
const typeLabel = (type: string) =>
    type ? type.charAt(0) + type.slice(1).toLowerCase() : type;

const empty: Omit<WorkHistory, "id"> = {
    role: "",
    company: "",
    location: "",
    type: "Full-Time",
    period: "",
    description: [],
    sort_order: 0,
};

export default function WorkHistoryPage() {
    const [entries, setEntries] = useState<WorkHistory[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isFetching, setIsFetching] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<WorkHistory | null>(null);
    const [form, setForm] = useState(empty);
    const [descInput, setDescInput] = useState("");
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [reordering, setReordering] = useState<string | null>(null);

    const fetchEntries = async () => {
        setIsFetching(true);
        try {
            setEntries(await listWorkHistory());
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        setIsFetching(false);
    };

    useEffect(() => {
        fetchEntries();
    }, []);

    const openAdd = () => {
        setEditing(null);
        setForm({ ...empty, sort_order: entries.length });
        setDescInput("");
        setShowForm(true);
    };

    const openEdit = (entry: WorkHistory) => {
        setEditing(entry);
        setForm({ ...entry });
        setDescInput((entry.description ?? []).join("\n"));
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditing(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const payload = {
            ...form,
            description: descInput
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean),
        };

        try {
            if (editing) {
                await updateWorkHistory(editing.id, payload);
            } else {
                await createWorkHistory(payload);
            }
            await fetchEntries();
            closeForm();
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        setIsDeleting(true);
        try {
            await deleteWorkHistory(id);
            await fetchEntries();
            setDeleteId(null);
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        setIsDeleting(false);
    };

    // One reorder call that writes only the rows whose position changed,
    // instead of two racing per-row writes.
    const move = async (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= entries.length) return;
        const next = [...entries];
        [next[index], next[target]] = [next[target], next[index]];
        setReordering(entries[index].id);
        try {
            await reorderWorkHistory(next.map((i) => i.id));
            await fetchEntries();
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        setReordering(null);
    };

    const moveUp = (index: number) => move(index, -1);
    const moveDown = (index: number) => move(index, 1);

    return (
        <>
            <div className="app-head">
                <div>
                    <h1>Work history</h1>
                    <p>
                        {entries.length} entr
                        {entries.length !== 1 ? "ies" : "y"}, listed in the
                        order the site shows them.
                    </p>
                </div>
                <div className="app-head__actions">
                    <button
                        type="button"
                        className="btn btn--primary btn--small"
                        onClick={openAdd}
                    >
                        <Plus aria-hidden="true" size={16} />
                        New entry
                    </button>
                </div>
            </div>

            <DashboardError
                message={error}
                onDismiss={() => setError(null)}
            />

            {/* List */}
            {isFetching ? (
                <ul className="records" aria-busy="true">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <li key={i} className="record">
                            <span
                                className="skeleton skeleton--row"
                                style={{ width: "100%" }}
                            />
                        </li>
                    ))}
                </ul>
            ) : entries.length === 0 ? (
                <div className="empty">
                    <strong>No work history yet</strong>
                    <p>Add your first entry.</p>
                    <button
                        type="button"
                        className="btn btn--primary btn--small"
                        onClick={openAdd}
                    >
                        New entry
                    </button>
                </div>
            ) : (
                <ul className="records">
                    {entries.map((entry, index) => {
                        const meta = [entry.company, entry.location]
                            .filter(Boolean)
                            .join(", ");
                        return (
                            <li
                                key={entry.id}
                                className="record"
                                aria-busy={
                                    reordering === entry.id || undefined
                                }
                            >
                                {/* Order indicator + arrows */}
                                <div className="record__order">
                                    <button
                                        type="button"
                                        className="icon-btn icon-btn--xs icon-btn--quiet"
                                        aria-label={`Move ${entry.role} up`}
                                        onClick={() => moveUp(index)}
                                        disabled={index === 0 || !!reordering}
                                    >
                                        <ChevronUp aria-hidden="true" />
                                    </button>
                                    <span className="record__index">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <button
                                        type="button"
                                        className="icon-btn icon-btn--xs icon-btn--quiet"
                                        aria-label={`Move ${entry.role} down`}
                                        onClick={() => moveDown(index)}
                                        disabled={
                                            index === entries.length - 1 ||
                                            !!reordering
                                        }
                                    >
                                        <ChevronDown aria-hidden="true" />
                                    </button>
                                </div>

                                {/* Info */}
                                <div className="record__main">
                                    <h3 className="record__title">
                                        {entry.role}
                                        <span className="badge">
                                            {typeLabel(entry.type)}
                                        </span>
                                    </h3>
                                    {meta && (
                                        <p className="record__meta">{meta}</p>
                                    )}
                                    {entry.period && (
                                        <p className="record__meta">
                                            {entry.period}
                                        </p>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="record__actions">
                                    <button
                                        type="button"
                                        className="btn btn--xs"
                                        onClick={() => openEdit(entry)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn--xs btn--danger"
                                        onClick={() => setDeleteId(entry.id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            {/* Add / Edit Modal */}
            {showForm && (
                <div
                    className="dialog-scrim"
                    onClick={(e) => e.target === e.currentTarget && closeForm()}
                >
                    <div
                        className="dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="work-dialog-title"
                    >
                        <div className="dialog__head">
                            <h2 id="work-dialog-title">
                                {editing ? "Edit entry" : "New entry"}
                            </h2>
                            <button
                                type="button"
                                className="icon-btn icon-btn--xs icon-btn--quiet"
                                aria-label="Close"
                                onClick={closeForm}
                            >
                                <X aria-hidden="true" />
                            </button>
                        </div>

                        <div className="dialog__body">
                            <form className="form" onSubmit={handleSubmit}>
                                {/* Role */}
                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="work-role"
                                    >
                                        Role <small>(required)</small>
                                    </label>
                                    <input
                                        id="work-role"
                                        className="input"
                                        value={form.role}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                role: e.target.value,
                                            })
                                        }
                                        placeholder="e.g. Frontend developer"
                                        required
                                    />
                                </div>

                                {/* Company + Location */}
                                <div className="form__row">
                                    <div className="field">
                                        <label
                                            className="field__label"
                                            htmlFor="work-company"
                                        >
                                            Company <small>(required)</small>
                                        </label>
                                        <input
                                            id="work-company"
                                            className="input"
                                            value={form.company}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    company: e.target.value,
                                                })
                                            }
                                            placeholder="Company name"
                                            required
                                        />
                                    </div>
                                    <div className="field">
                                        <label
                                            className="field__label"
                                            htmlFor="work-location"
                                        >
                                            Location
                                        </label>
                                        <input
                                            id="work-location"
                                            className="input"
                                            value={form.location}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    location: e.target.value,
                                                })
                                            }
                                            placeholder="e.g. Nigeria"
                                        />
                                    </div>
                                </div>

                                {/* Type + Period */}
                                <div className="form__row">
                                    <div className="field">
                                        <label
                                            className="field__label"
                                            htmlFor="work-type"
                                        >
                                            Type
                                        </label>
                                        <select
                                            id="work-type"
                                            className="input"
                                            value={form.type}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    type: e.target.value,
                                                })
                                            }
                                        >
                                            {WORK_TYPES.map((t) => (
                                                <option key={t} value={t}>
                                                    {typeLabel(t)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="field">
                                        <label
                                            className="field__label"
                                            htmlFor="work-period"
                                        >
                                            Period
                                        </label>
                                        <input
                                            id="work-period"
                                            className="input"
                                            value={form.period}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    period: e.target.value,
                                                })
                                            }
                                            placeholder="e.g. Jan 2024 - Present"
                                        />
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="work-description"
                                    >
                                        Description
                                    </label>
                                    <textarea
                                        id="work-description"
                                        className="input"
                                        rows={6}
                                        value={descInput}
                                        onChange={(e) =>
                                            setDescInput(e.target.value)
                                        }
                                        placeholder={
                                            "One bullet point per line...\nLed frontend development...\nOptimized performance..."
                                        }
                                        aria-describedby="work-description-hint"
                                    />
                                    <p
                                        className="field__hint"
                                        id="work-description-hint"
                                    >
                                        One point per line. Each line becomes a
                                        bullet.
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="dialog__foot">
                                    <button
                                        type="button"
                                        className="btn btn--small"
                                        onClick={closeForm}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn--primary btn--small"
                                        disabled={isSubmitting}
                                        aria-busy={isSubmitting || undefined}
                                    >
                                        {isSubmitting && (
                                            <span
                                                className="spinner"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {isSubmitting
                                            ? "Saving"
                                            : editing
                                              ? "Save changes"
                                              : "Add entry"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            {deleteId && (
                <div className="dialog-scrim">
                    <div
                        className="dialog dialog--s"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="work-delete-title"
                    >
                        <div className="dialog__head">
                            <h2 id="work-delete-title">Delete entry?</h2>
                        </div>
                        <div className="dialog__body">
                            <p>
                                This action cannot be undone. This work history
                                entry will be permanently removed.
                            </p>
                            <div className="dialog__foot">
                                <button
                                    type="button"
                                    className="btn btn--small"
                                    onClick={() => setDeleteId(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn--small btn--danger-fill"
                                    onClick={() => handleDelete(deleteId)}
                                    disabled={isDeleting}
                                    aria-busy={isDeleting || undefined}
                                >
                                    {isDeleting && (
                                        <span
                                            className="spinner"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {isDeleting ? "Deleting" : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
