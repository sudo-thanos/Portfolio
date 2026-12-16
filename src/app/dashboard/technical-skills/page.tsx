"use client";

import { ChevronDown, ChevronUp, Info, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import DashboardError, { errorMessage } from "@/components/DashboardError";
import {
    createSkill,
    deleteSkill,
    listSkills,
    reorderSkills,
    updateSkill,
} from "@/lib/db";

interface Skill {
    id: string;
    name: string;
    slug: string;
    sort_order: number;
    created_at: string;
}

const empty: Omit<Skill, "id" | "created_at"> = {
    name: "",
    slug: "",
    sort_order: 0,
};

export default function SkillsPage() {
    const [skills, setSkills] = useState<Skill[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isFetching, setIsFetching] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Skill | null>(null);
    const [form, setForm] = useState(empty);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [reordering, setReordering] = useState<string | null>(null);

    const fetchSkills = async () => {
        setIsFetching(true);
        try {
            setSkills(await listSkills());
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        setIsFetching(false);
    };

    useEffect(() => {
        fetchSkills();
    }, []);

    const openAdd = () => {
        setEditing(null);
        setForm({ ...empty, sort_order: skills.length });
        setShowForm(true);
    };

    const openEdit = (skill: Skill) => {
        setEditing(skill);
        setForm({
            name: skill.name,
            slug: skill.slug,
            sort_order: skill.sort_order,
        });
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditing(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            if (editing) {
                await updateSkill(editing.id, form);
            } else {
                await createSkill(form);
            }
            await fetchSkills();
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
            await deleteSkill(id);
            await fetchSkills();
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
        if (target < 0 || target >= skills.length) return;
        const next = [...skills];
        [next[index], next[target]] = [next[target], next[index]];
        setReordering(skills[index].id);
        try {
            await reorderSkills(next.map((s) => s.id));
            await fetchSkills();
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        setReordering(null);
    };

    const moveUp = (index: number) => move(index, -1);
    const moveDown = (index: number) => move(index, 1);

    // Auto-generate slug from name
    const handleNameChange = (value: string) => {
        const autoSlug = value
            .toLowerCase()
            .replace(/\s+/g, "")
            .replace(/\./g, "dot")
            .replace(/[^a-z0-9]/g, "");
        setForm({ ...form, name: value, slug: autoSlug });
    };

    return (
        <>
            <div className="app-head">
                <div>
                    <h1>Skills</h1>
                    <p>
                        The technologies in your tech stack.{" "}
                        {skills.length} skill{skills.length !== 1 ? "s" : ""}.
                    </p>
                </div>
                <div className="app-head__actions">
                    <button
                        type="button"
                        onClick={openAdd}
                        className="btn btn--primary btn--small"
                    >
                        <Plus aria-hidden="true" size={16} />
                        Add skill
                    </button>
                </div>
            </div>

            <DashboardError
                message={error}
                onDismiss={() => setError(null)}
            />

            <div className="alert">
                <Info aria-hidden="true" size={16} />
                <p>
                    Icons are served from{" "}
                    <a
                        href="https://simpleicons.org"
                        target="_blank"
                        rel="noreferrer"
                        className="link"
                    >
                        simpleicons.org
                    </a>
                    . Search for your technology there to find the correct slug.
                </p>
            </div>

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
            ) : skills.length === 0 ? (
                <div className="empty">
                    <strong>No skills yet</strong>
                    <p>Add your first one.</p>
                    <button
                        type="button"
                        onClick={openAdd}
                        className="btn btn--primary btn--small"
                    >
                        <Plus aria-hidden="true" size={16} />
                        Add skill
                    </button>
                </div>
            ) : (
                <ul className="records">
                    {skills.map((skill, index) => (
                        <li
                            key={skill.id}
                            className="record"
                            aria-busy={reordering === skill.id || undefined}
                        >
                            <div className="record__order">
                                <button
                                    type="button"
                                    onClick={() => moveUp(index)}
                                    disabled={index === 0 || !!reordering}
                                    className="icon-btn icon-btn--xs icon-btn--quiet"
                                    aria-label={`Move ${skill.name} up`}
                                >
                                    <ChevronUp aria-hidden="true" />
                                </button>
                                <span className="record__index">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => moveDown(index)}
                                    disabled={
                                        index === skills.length - 1 ||
                                        !!reordering
                                    }
                                    className="icon-btn icon-btn--xs icon-btn--quiet"
                                    aria-label={`Move ${skill.name} down`}
                                >
                                    <ChevronDown aria-hidden="true" />
                                </button>
                            </div>

                            <span className="record__icon">
                                <img
                                    src={`https://cdn.simpleicons.org/${skill.slug}`}
                                    alt={skill.name}
                                    onError={(e) => {
                                        (
                                            e.target as HTMLImageElement
                                        ).style.display = "none";
                                    }}
                                />
                            </span>

                            <div className="record__main">
                                <h3 className="record__title">{skill.name}</h3>
                                <p className="record__meta">{skill.slug}</p>
                            </div>

                            <div className="record__actions">
                                <button
                                    type="button"
                                    onClick={() => openEdit(skill)}
                                    className="btn btn--xs"
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteId(skill.id)}
                                    className="btn btn--xs btn--danger"
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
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
                        aria-labelledby="skill-dialog-title"
                    >
                        <div className="dialog__head">
                            <h2 id="skill-dialog-title">
                                {editing ? "Edit skill" : "New skill"}
                            </h2>
                            <button
                                type="button"
                                onClick={closeForm}
                                className="icon-btn icon-btn--xs icon-btn--quiet"
                                aria-label="Close"
                            >
                                <X aria-hidden="true" />
                            </button>
                        </div>

                        <div className="dialog__body">
                            <form onSubmit={handleSubmit} className="form">
                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="skill-name"
                                    >
                                        Name <small>(required)</small>
                                    </label>
                                    <input
                                        id="skill-name"
                                        className="input"
                                        value={form.name}
                                        onChange={(e) =>
                                            handleNameChange(e.target.value)
                                        }
                                        placeholder="e.g. Next.js"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="skill-slug"
                                    >
                                        Simple Icons slug{" "}
                                        <small>(required)</small>
                                    </label>
                                    <input
                                        id="skill-slug"
                                        className="input"
                                        value={form.slug}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                slug: e.target.value,
                                            })
                                        }
                                        placeholder="e.g. nextdotjs"
                                        aria-describedby="skill-slug-hint"
                                        required
                                    />
                                    <p
                                        className="field__hint"
                                        id="skill-slug-hint"
                                    >
                                        Generated from the name. Change it if
                                        it is wrong.
                                    </p>
                                </div>

                                {form.slug && (
                                    <div className="flex items-center gap-3">
                                        <span className="record__icon">
                                            <img
                                                src={`https://cdn.simpleicons.org/${form.slug}`}
                                                alt={form.name}
                                                onError={(e) => {
                                                    (
                                                        e.target as HTMLImageElement
                                                    ).src = "";
                                                }}
                                            />
                                        </span>
                                        <div className="min-w-0">
                                            <p>Icon preview</p>
                                            <p className="field__hint">
                                                If no icon appears, the slug may
                                                be incorrect.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="dialog__foot">
                                    <button
                                        type="button"
                                        onClick={closeForm}
                                        className="btn btn--small"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        aria-busy={isSubmitting || undefined}
                                        className="btn btn--primary btn--small"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <span
                                                    className="spinner"
                                                    aria-hidden="true"
                                                />
                                                Saving
                                            </>
                                        ) : editing ? (
                                            "Save changes"
                                        ) : (
                                            "Add skill"
                                        )}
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
                        aria-labelledby="skill-delete-title"
                    >
                        <div className="dialog__head">
                            <h2 id="skill-delete-title">Delete skill?</h2>
                        </div>
                        <div className="dialog__body">
                            <p>
                                This skill will be permanently removed from your
                                portfolio.
                            </p>
                            <div className="dialog__foot">
                                <button
                                    type="button"
                                    onClick={() => setDeleteId(null)}
                                    className="btn btn--small"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(deleteId)}
                                    disabled={isDeleting}
                                    aria-busy={isDeleting || undefined}
                                    className="btn btn--small btn--danger-fill"
                                >
                                    {isDeleting ? (
                                        <>
                                            <span
                                                className="spinner"
                                                aria-hidden="true"
                                            />
                                            Deleting
                                        </>
                                    ) : (
                                        "Delete"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
