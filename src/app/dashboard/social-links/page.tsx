"use client";

import { ChevronDown, ChevronUp, Info, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import DashboardError, { errorMessage } from "@/components/DashboardError";
import {
    createSocialLink,
    deleteSocialLink,
    listSocialLinks,
    reorderSocialLinks,
    updateSocialLink,
} from "@/lib/db";

interface SocialLink {
    id: string;
    platform: string;
    slug: string;
    url: string;
    sort_order: number;
    created_at: string;
}

const empty: Omit<SocialLink, "id" | "created_at"> = {
    platform: "",
    slug: "",
    url: "",
    sort_order: 0,
};

const PRESETS = [
    { platform: "GitHub", slug: "github" },
    { platform: "LinkedIn", slug: "linkedin" },
    { platform: "Twitter / X", slug: "x" },
    { platform: "Instagram", slug: "instagram" },
    { platform: "Discord", slug: "discord" },
];

export default function SocialLinksPage() {
    const [links, setLinks] = useState<SocialLink[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isFetching, setIsFetching] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<SocialLink | null>(null);
    const [form, setForm] = useState(empty);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [reordering, setReordering] = useState<string | null>(null);

    const fetchLinks = async () => {
        setIsFetching(true);
        try {
            setLinks(await listSocialLinks());
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        setIsFetching(false);
    };

    useEffect(() => {
        fetchLinks();
    }, []);

    const openAdd = () => {
        setEditing(null);
        setForm({ ...empty, sort_order: links.length });
        setShowForm(true);
    };

    const openEdit = (link: SocialLink) => {
        setEditing(link);
        setForm({
            platform: link.platform,
            slug: link.slug,
            url: link.url,
            sort_order: link.sort_order,
        });
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditing(null);
    };

    const applyPreset = (preset: { platform: string; slug: string }) => {
        setForm({ ...form, platform: preset.platform, slug: preset.slug });
    };

    const handleNameChange = (value: string) => {
        const autoSlug = value
            .toLowerCase()
            .replace(/\s+/g, "")
            .replace(/[^a-z0-9]/g, "");
        setForm({ ...form, platform: value, slug: autoSlug });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (editing) {
                await updateSocialLink(editing.id, form);
            } else {
                await createSocialLink(form);
            }
            await fetchLinks();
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
            await deleteSocialLink(id);
            await fetchLinks();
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
        if (target < 0 || target >= links.length) return;
        const next = [...links];
        [next[index], next[target]] = [next[target], next[index]];
        setReordering(links[index].id);
        try {
            await reorderSocialLinks(next.map((l) => l.id));
            await fetchLinks();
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
                    <h1>Social links</h1>
                    <p>
                        Your profiles on other platforms.{" "}
                        {links.length} link{links.length !== 1 ? "s" : ""}.
                    </p>
                </div>
                <div className="app-head__actions">
                    <button
                        type="button"
                        onClick={openAdd}
                        className="btn btn--primary btn--small"
                    >
                        <Plus aria-hidden="true" size={16} />
                        Add link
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
                    . Use the preset buttons or search for the correct slug
                    manually.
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
            ) : links.length === 0 ? (
                <div className="empty">
                    <strong>No social links yet</strong>
                    <p>Add your first one.</p>
                    <button
                        type="button"
                        onClick={openAdd}
                        className="btn btn--primary btn--small"
                    >
                        <Plus aria-hidden="true" size={16} />
                        Add link
                    </button>
                </div>
            ) : (
                <ul className="records">
                    {links.map((link, index) => (
                        <li
                            key={link.id}
                            className="record"
                            aria-busy={reordering === link.id || undefined}
                        >
                            <div className="record__order">
                                <button
                                    type="button"
                                    onClick={() => moveUp(index)}
                                    disabled={index === 0 || !!reordering}
                                    className="icon-btn icon-btn--xs icon-btn--quiet"
                                    aria-label={`Move ${link.platform} up`}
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
                                        index === links.length - 1 ||
                                        !!reordering
                                    }
                                    className="icon-btn icon-btn--xs icon-btn--quiet"
                                    aria-label={`Move ${link.platform} down`}
                                >
                                    <ChevronDown aria-hidden="true" />
                                </button>
                            </div>

                            <span className="record__icon">
                                <img
                                    src={`https://cdn.simpleicons.org/${link.slug}`}
                                    alt={link.platform}
                                    onError={(e) => {
                                        (
                                            e.target as HTMLImageElement
                                        ).style.display = "none";
                                    }}
                                />
                            </span>

                            <div className="record__main">
                                <h3 className="record__title">
                                    {link.platform}
                                </h3>
                                <p className="record__meta">
                                    <a
                                        href={link.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="link"
                                    >
                                        {link.url}
                                    </a>
                                </p>
                            </div>

                            <div className="record__actions">
                                <button
                                    type="button"
                                    onClick={() => openEdit(link)}
                                    className="btn btn--xs"
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteId(link.id)}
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
                        aria-labelledby="link-dialog-title"
                    >
                        <div className="dialog__head">
                            <h2 id="link-dialog-title">
                                {editing ? "Edit link" : "New link"}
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
                                <div
                                    className="field"
                                    role="group"
                                    aria-labelledby="link-presets-label"
                                >
                                    <span
                                        className="field__label"
                                        id="link-presets-label"
                                    >
                                        Quick presets
                                    </span>
                                    <div className="choices">
                                        {PRESETS.map((preset) => (
                                            <button
                                                key={preset.slug}
                                                type="button"
                                                onClick={() =>
                                                    applyPreset(preset)
                                                }
                                                aria-pressed={
                                                    form.slug === preset.slug
                                                }
                                                className="choice inline-flex items-center justify-center gap-2"
                                            >
                                                <img
                                                    src={`https://cdn.simpleicons.org/${preset.slug}`}
                                                    alt=""
                                                    aria-hidden="true"
                                                    width={14}
                                                    height={14}
                                                />
                                                {preset.platform}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="link-platform"
                                    >
                                        Platform name <small>(required)</small>
                                    </label>
                                    <input
                                        id="link-platform"
                                        className="input"
                                        value={form.platform}
                                        onChange={(e) =>
                                            handleNameChange(e.target.value)
                                        }
                                        placeholder="e.g. GitHub"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="link-slug"
                                    >
                                        Simple Icons slug{" "}
                                        <small>(required)</small>
                                    </label>
                                    <input
                                        id="link-slug"
                                        className="input"
                                        value={form.slug}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                slug: e.target.value,
                                            })
                                        }
                                        placeholder="e.g. github"
                                        aria-describedby="link-slug-hint"
                                        required
                                    />
                                    <p
                                        className="field__hint"
                                        id="link-slug-hint"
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
                                                alt={form.platform}
                                            />
                                        </span>
                                        <p className="field__hint">
                                            Icon preview. If it is blank, the
                                            slug may be incorrect.
                                        </p>
                                    </div>
                                )}

                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="link-url"
                                    >
                                        URL <small>(required)</small>
                                    </label>
                                    <input
                                        id="link-url"
                                        className="input"
                                        value={form.url}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                url: e.target.value,
                                            })
                                        }
                                        placeholder="https://github.com/username"
                                        type="url"
                                        required
                                    />
                                </div>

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
                                            "Add link"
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
                        aria-labelledby="link-delete-title"
                    >
                        <div className="dialog__head">
                            <h2 id="link-delete-title">Delete link?</h2>
                        </div>
                        <div className="dialog__body">
                            <p>This social link will be permanently removed.</p>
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
