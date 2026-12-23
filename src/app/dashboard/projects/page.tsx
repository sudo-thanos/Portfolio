"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import DashboardError, { errorMessage } from "@/components/DashboardError";
import {
    createProject,
    deleteProject,
    listProjects,
    removeProjectImage,
    reorderFeatured,
    reorderProjects,
    updateProject,
    updateProjectFields,
    uploadProjectImage,
    type ProjectInput,
} from "@/lib/db";
import {
    HOMEPAGE_TILES,
    featuredInOrder,
    homepageProjects,
} from "@/lib/featured";
import {
    PROJECT_TYPES,
    PROJECT_TYPE_META,
    projectTypeOf,
    type Project,
} from "@/lib/types";
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    GripVertical,
    Plus,
    X,
} from "lucide-react";

/** Columns added by later SQL files: a save that needs one names the file. */
const MIGRATIONS: [RegExp, string][] = [
    [/screenshots/i, "supabase/project-screenshots.sql"],
    [/featured_order|hidden/i, "supabase/project-homepage-and-hidden.sql"],
];

function friendlyError(err: unknown): string {
    const message = errorMessage(err);
    if (/column/i.test(message)) {
        for (const [pattern, file] of MIGRATIONS) {
            if (pattern.test(message)) {
                return `The database is missing a column this needs. Run ${file} in the Supabase SQL editor, then try again.`;
            }
        }
    }
    return message;
}

/** Which list a drag belongs to: a project kind's section, or the homepage. */
type DragScope = string;

/** Extra app screenshots, besides the thumbnail. */
const MAX_SHOTS = 3;

/** A screenshot in the form: already stored (url) or picked but not uploaded (file). */
type Shot = { preview: string; url?: string; file?: File };

const empty: ProjectInput = {
    title: "",
    description: "",
    tech_stack: [],
    tag: "",
    project_type: "client",
    live_url: "",
    repo_url: "",
    featured: false,
    thumbnail_url: "",
    sort_order: 0,
};

export default function Projects() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Project | null>(null);
    const [form, setForm] = useState(empty);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>("");
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [techInput, setTechInput] = useState("");
    const [tagInput, setTagInput] = useState("");
    const [loading, setIsLoading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [isEditing, setIsEdting] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [reordering, setReordering] = useState<string | null>(null);
    const [shots, setShots] = useState<Shot[]>([]);
    // Drag and drop: the row being dragged, and where it would land.
    const [drag, setDrag] = useState<{ id: string; scope: DragScope } | null>(
        null,
    );
    const [dropAt, setDropAt] = useState<{
        id: string;
        after: boolean;
        scope: DragScope;
    } | null>(null);

    const openAdd = () => {
        setEditing(null);
        setForm({ ...empty });
        setImageFile(null);
        setImagePreview("");
        setShots([]);
        setTechInput("");
        setTagInput("");
        setShowForm(true);
    };

    const openEdit = (project: Project) => {
        setEditing(project);
        setForm({ ...project, project_type: projectTypeOf(project) });
        setImagePreview(project.thumbnail_url);
        setShots(
            (project.screenshots ?? []).map((url) => ({ url, preview: url })),
        );
        setTechInput((project.tech_stack ?? []).join(", "));
        setTagInput(project.tag ?? "");
        setImageFile(null);
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditing(null);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleShotsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = "";
        setShots((current) =>
            [
                ...current,
                ...files.map((file) => ({
                    file,
                    preview: URL.createObjectURL(file),
                })),
            ].slice(0, MAX_SHOTS),
        );
    };

    const moveShot = (index: number, direction: -1 | 1) =>
        setShots((current) => {
            const target = index + direction;
            if (target < 0 || target >= current.length) return current;
            const next = [...current];
            [next[index], next[target]] = [next[target], next[index]];
            return next;
        });

    // quiet: refresh in place, without swapping the list for skeletons.
    const fetchProjects = async (quiet = false) => {
        if (!quiet) setIsFetching(true);
        try {
            setProjects(await listProjects());
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        if (!quiet) setIsFetching(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        editing ? setIsEdting(true) : setIsCreating(true);

        try {
            let thumbnailUrl = form.thumbnail_url;

            if (imageFile) {
                const { url } = await uploadProjectImage(imageFile);
                thumbnailUrl = url;
            }

            const shotUrls = await Promise.all(
                shots.map(async (shot) =>
                    shot.file
                        ? (await uploadProjectImage(shot.file)).url
                        : shot.url!,
                ),
            );
            // Only send the field when there is something to say, so the
            // form keeps working before project-screenshots.sql has run.
            const sendShots =
                shotUrls.length > 0 || (editing?.screenshots ?? []).length > 0;

            const payload: ProjectInput = {
                title: form.title,
                description: form.description,
                tech_stack: techInput
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                tag: tagInput,
                project_type: form.project_type,
                live_url: form.live_url,
                repo_url: form.repo_url,
                featured: form.featured,
                thumbnail_url: thumbnailUrl,
                // A new project goes to the top: one below the smallest
                // position in use. The next reorder renumbers from 0.
                sort_order: editing
                    ? form.sort_order
                    : projects.length
                      ? Math.min(...projects.map((p) => p.sort_order)) - 1
                      : 0,
                ...(sendShots ? { screenshots: shotUrls } : {}),
                // Only sent once the columns exist (or when needed), so the
                // form keeps working before the homepage SQL file has run.
                ...(hasColumn("hidden") || form.hidden
                    ? { hidden: !!form.hidden }
                    : {}),
                // Newly featured: last in the homepage order.
                ...(hasColumn("featured_order") &&
                form.featured &&
                !editing?.featured
                    ? {
                          featured_order:
                              Math.max(
                                  -1,
                                  ...projects
                                      .filter((p) => p.featured)
                                      .map((p) => p.featured_order ?? -1),
                              ) + 1,
                      }
                    : {}),
            };

            if (editing) {
                await updateProject(editing.id, payload);
            } else {
                await createProject(payload);
            }

            // Images taken out or replaced in the form leave storage too.
            const dropped = [
                ...(editing?.thumbnail_url &&
                editing.thumbnail_url !== thumbnailUrl
                    ? [editing.thumbnail_url]
                    : []),
                ...(editing?.screenshots ?? []).filter(
                    (url) => !shotUrls.includes(url),
                ),
            ];
            await Promise.all(dropped.map(removeProjectImage));

            await fetchProjects();
            closeForm();
        } catch (err) {
            setError(friendlyError(err));
            console.error(err);
        } finally {
            setIsLoading(false);
            setIsCreating(false);
            setIsEdting(false);
        }
    };

    const handleDelete = async (id: string) => {
        const project = projects.find((p) => p.id === id);
        if (!project) return;

        setIsDeleting(true);
        try {
            await deleteProject(project);
            setDeleteId(null);
            await fetchProjects();
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        setIsDeleting(false);
    };

    // Projects are stored in one flat, globally-ordered list but shown in two
    // sections, so ordering has to be per-section: a project can only move past
    // its neighbours of the same kind.
    const sections = useMemo(
        () =>
            PROJECT_TYPES.map((type) => ({
                type,
                meta: PROJECT_TYPE_META[type],
                items: projects.filter((p) => projectTypeOf(p) === type),
            })),
        [projects],
    );

    // Writes a section's new order. The section's rows go back into the slots
    // they already occupy in the full list, leaving the other section alone,
    // and the list updates on screen before the write so a drop feels instant.
    const commitOrder = async (
        group: Project[],
        reordered: Project[],
        movedId: string,
    ) => {
        const queue = reordered.map((p) => p.id);
        const inGroup = new Set(group.map((p) => p.id));
        const ids = projects.map((p) =>
            inGroup.has(p.id) ? queue.shift()! : p.id,
        );
        const byId = new Map(projects.map((p) => [p.id, p]));
        const previous = projects;

        setProjects(ids.map((id) => byId.get(id)!));
        setReordering(movedId);
        try {
            await reorderProjects(ids);
            await fetchProjects(true);
        } catch (err) {
            setProjects(previous);
            setError(errorMessage(err));
            console.error(err);
        }
        setReordering(null);
    };

    const move = (group: Project[], index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= group.length) return;
        const reordered = [...group];
        [reordered[index], reordered[target]] = [
            reordered[target],
            reordered[index],
        ];
        commitOrder(group, reordered, group[index].id);
    };

    /** True once the column exists in the database (it comes back on every row). */
    const hasColumn = (key: string) => projects.some((p) => key in p);

    // The homepage list: featured projects in homepage order, and the six
    // tiles the homepage actually shows (the same rule as the live page).
    const featured = useMemo(() => featuredInOrder(projects), [projects]);
    const onHomepage = useMemo(() => homepageProjects(projects), [projects]);
    const bigTileId = onHomepage[0]?.id;
    const shownIds = new Set(onHomepage.map((p) => p.id));
    const filledFromOrder = onHomepage.filter((p) => !p.featured).length;

    // Writes the homepage order; the list updates on screen first.
    const commitFeatured = async (reordered: Project[], movedId: string) => {
        const ids = reordered.map((p) => p.id);
        const position = new Map(ids.map((id, i) => [id, i]));
        const previous = projects;

        setProjects(
            projects.map((p) =>
                position.has(p.id)
                    ? { ...p, featured_order: position.get(p.id)! }
                    : p,
            ),
        );
        setReordering(movedId);
        try {
            await reorderFeatured(ids);
            await fetchProjects(true);
        } catch (err) {
            setProjects(previous);
            setError(friendlyError(err));
            console.error(err);
        }
        setReordering(null);
    };

    const moveFeatured = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= featured.length) return;
        const reordered = [...featured];
        [reordered[index], reordered[target]] = [
            reordered[target],
            reordered[index],
        ];
        commitFeatured(reordered, featured[index].id);
    };

    const makeBigTile = (project: Project) =>
        commitFeatured(
            [project, ...featured.filter((p) => p.id !== project.id)],
            project.id,
        );

    // One-field changes (hide, show, take off the homepage), shown at once.
    const changeProject = async (
        project: Project,
        fields: Partial<ProjectInput>,
    ) => {
        const previous = projects;
        setProjects(
            projects.map((p) => (p.id === project.id ? { ...p, ...fields } : p)),
        );
        setReordering(project.id);
        try {
            await updateProjectFields(project.id, fields);
            await fetchProjects(true);
        } catch (err) {
            setProjects(previous);
            setError(friendlyError(err));
            console.error(err);
        }
        setReordering(null);
    };

    const endDrag = () => {
        setDrag(null);
        setDropAt(null);
    };

    // A drop only lands in the list the drag started in.
    const dragOver = (
        scope: DragScope,
        over: Project,
        e: React.DragEvent,
    ) => {
        if (drag?.scope !== scope) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const box = e.currentTarget.getBoundingClientRect();
        const after = e.clientY > box.top + box.height / 2;
        if (
            dropAt?.id !== over.id ||
            dropAt.after !== after ||
            dropAt.scope !== scope
        ) {
            setDropAt({ id: over.id, after, scope });
        }
    };

    const drop = (
        scope: DragScope,
        group: Project[],
        e: React.DragEvent,
        commit: (reordered: Project[], movedId: string) => void,
    ) => {
        e.preventDefault();
        const dragged =
            drag?.scope === scope
                ? group.find((p) => p.id === drag.id)
                : undefined;
        const target = dropAt?.scope === scope ? dropAt : null;
        endDrag();
        if (!dragged || !target || target.id === dragged.id) return;

        const rest = group.filter((p) => p.id !== dragged.id);
        const at =
            rest.findIndex((p) => p.id === target.id) + (target.after ? 1 : 0);
        const reordered = [...rest.slice(0, at), dragged, ...rest.slice(at)];
        if (reordered.every((p, i) => p.id === group[i].id)) return;
        commit(reordered, dragged.id);
    };

    /** The drag-and-drop props of one row in one list. */
    const dragProps = (
        scope: DragScope,
        group: Project[],
        project: Project,
        commit: (reordered: Project[], movedId: string) => void,
    ) => ({
        isDragging: drag?.scope === scope && drag.id === project.id,
        dropEdge:
            dropAt?.scope === scope &&
            dropAt.id === project.id &&
            drag?.id !== project.id
                ? dropAt.after
                    ? ("after" as const)
                    : ("before" as const)
                : undefined,
        onDragStart: (e: React.DragEvent) => {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", project.id);
            setDrag({ id: project.id, scope });
        },
        onDragOver: (e: React.DragEvent) => dragOver(scope, project, e),
        onDrop: (e: React.DragEvent) => drop(scope, group, e, commit),
        onDragEnd: endDrag,
    });

    /** Why a featured project is or is not on the homepage. */
    const homepageBadge = (project: Project) =>
        project.id === bigTileId ? (
            <span className="badge badge--accent">Big tile</span>
        ) : project.hidden ? (
            <span className="badge badge--muted">Hidden, not shown</span>
        ) : !project.thumbnail_url ? (
            <span className="badge badge--muted">No image, not shown</span>
        ) : !shownIds.has(project.id) ? (
            <span className="badge badge--muted">
                Not shown, only {HOMEPAGE_TILES} tiles
            </span>
        ) : null;

    useEffect(() => {
        fetchProjects();
    }, []);

    const isSubmitting = editing ? isEditing : isCreating;

    return (
        <>
            <div className="app-head">
                <div>
                    <h1>Projects</h1>
                    <p>
                        {projects.length} project
                        {projects.length !== 1 ? "s" : ""}
                        {projects.length > 0 &&
                            `: ${sections
                                .map(
                                    ({ meta, items }) =>
                                        `${items.length} ${meta.label.toLowerCase()}`,
                                )
                                .join(", ")}`}
                    </p>
                </div>
                <div className="app-head__actions">
                    <button
                        type="button"
                        className="btn btn--primary btn--small"
                        onClick={openAdd}
                    >
                        <Plus aria-hidden="true" size={16} />
                        Add project
                    </button>
                </div>
            </div>

            <DashboardError
                message={error}
                onDismiss={() => setError(null)}
            />

            {/* List: one section per project kind */}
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
            ) : projects.length === 0 ? (
                <div className="empty">
                    <strong>No projects yet</strong>
                    <p>Add your first one.</p>
                    <button
                        type="button"
                        className="btn btn--primary btn--small"
                        onClick={openAdd}
                    >
                        Add project
                    </button>
                </div>
            ) : (
                <>
                <section aria-labelledby="homepage-head">
                    <div className="app-sub">
                        <h2 id="homepage-head">Homepage</h2>
                        <p>{featured.length} featured</p>
                    </div>
                    <p className="app-note">
                        Featured projects, in the order they appear on the
                        homepage. The first one with an image fills the big
                        tile. Drag or use the arrows to reorder.
                    </p>
                    {featured.length === 0 ? (
                        <div className="empty">
                            <strong>No featured projects</strong>
                            <p>
                                The homepage shows the first {HOMEPAGE_TILES}{" "}
                                projects with an image, in the order below.
                                Tick &ldquo;Mark as featured project&rdquo; on
                                a project to choose it here.
                            </p>
                        </div>
                    ) : (
                        <ul className="records">
                            {featured.map((project, index) => (
                                <ProjectRow
                                    key={project.id}
                                    compact
                                    project={project}
                                    index={index}
                                    count={featured.length}
                                    busy={!!reordering}
                                    isMoving={reordering === project.id}
                                    onMoveUp={() => moveFeatured(index, -1)}
                                    onMoveDown={() => moveFeatured(index, 1)}
                                    {...dragProps(
                                        "homepage",
                                        featured,
                                        project,
                                        commitFeatured,
                                    )}
                                    badge={homepageBadge(project)}
                                    actions={
                                        <>
                                            {project.id !== bigTileId && (
                                                <button
                                                    type="button"
                                                    className="btn btn--xs"
                                                    onClick={() =>
                                                        makeBigTile(project)
                                                    }
                                                    disabled={
                                                        !!reordering ||
                                                        !!project.hidden ||
                                                        !project.thumbnail_url
                                                    }
                                                >
                                                    Make big tile
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="btn btn--xs"
                                                aria-label={`Remove ${project.title} from the homepage`}
                                                onClick={() =>
                                                    changeProject(project, {
                                                        featured: false,
                                                    })
                                                }
                                                disabled={!!reordering}
                                            >
                                                Remove
                                            </button>
                                        </>
                                    }
                                />
                            ))}
                        </ul>
                    )}
                    {featured.length > 0 && filledFromOrder > 0 && (
                        <p className="app-note">
                            The other {filledFromOrder} tile
                            {filledFromOrder !== 1 ? "s" : ""} come from the
                            project order below.
                        </p>
                    )}
                </section>
                {sections.map(({ type, meta, items }) => (
                    <section key={type}>
                        <div className="app-sub">
                            <h2>{sentenceCase(meta.heading)}</h2>
                            <p>
                                {items.length} project
                                {items.length !== 1 ? "s" : ""}
                            </p>
                        </div>

                        {items.length === 0 ? (
                            <div className="empty">
                                <strong>Nothing here yet</strong>
                                <p>
                                    Set a project&apos;s kind to {meta.label}{" "}
                                    to list it in this section.
                                </p>
                            </div>
                        ) : (
                            <ul className="records">
                                {items.map((project, index) => (
                                    <ProjectRow
                                        key={project.id}
                                        project={project}
                                        index={index}
                                        count={items.length}
                                        busy={!!reordering}
                                        isMoving={reordering === project.id}
                                        onMoveUp={() => move(items, index, -1)}
                                        onMoveDown={() =>
                                            move(items, index, 1)
                                        }
                                        {...dragProps(
                                            type,
                                            items,
                                            project,
                                            (reordered, movedId) =>
                                                commitOrder(
                                                    items,
                                                    reordered,
                                                    movedId,
                                                ),
                                        )}
                                        onToggleHidden={() =>
                                            changeProject(project, {
                                                hidden: !project.hidden,
                                            })
                                        }
                                        onEdit={() => openEdit(project)}
                                        onDelete={() =>
                                            setDeleteId(project.id)
                                        }
                                    />
                                ))}
                            </ul>
                        )}
                    </section>
                ))}
                </>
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
                        aria-labelledby="project-dialog-title"
                    >
                        <div className="dialog__head">
                            <h2 id="project-dialog-title">
                                {editing ? "Edit project" : "New project"}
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
                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="project-title"
                                    >
                                        Title <small>(required)</small>
                                    </label>
                                    <input
                                        id="project-title"
                                        className="input"
                                        value={form.title}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                title: e.target.value,
                                            })
                                        }
                                        placeholder="Project name"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="project-description"
                                    >
                                        Description
                                    </label>
                                    <textarea
                                        id="project-description"
                                        className="input"
                                        value={form.description}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                description: e.target.value,
                                            })
                                        }
                                        placeholder="Brief description"
                                    />
                                </div>

                                <div className="field">
                                    <span
                                        className="field__label"
                                        id="project-kind-label"
                                    >
                                        Kind
                                    </span>
                                    <div
                                        className="choices"
                                        role="group"
                                        aria-labelledby="project-kind-label"
                                        aria-describedby="project-kind-hint"
                                    >
                                        {PROJECT_TYPES.map((type) => {
                                            const selected =
                                                form.project_type === type;
                                            return (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    className="choice"
                                                    aria-pressed={selected}
                                                    onClick={() =>
                                                        setForm({
                                                            ...form,
                                                            project_type: type,
                                                        })
                                                    }
                                                >
                                                    {
                                                        PROJECT_TYPE_META[type]
                                                            .label
                                                    }
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <p
                                        className="field__hint"
                                        id="project-kind-hint"
                                    >
                                        {
                                            PROJECT_TYPE_META[form.project_type]
                                                .blurb
                                        }
                                    </p>
                                </div>

                                <div className="form__row">
                                    <div className="field">
                                        <label
                                            className="field__label"
                                            htmlFor="project-tech"
                                        >
                                            Tech stack
                                        </label>
                                        <input
                                            id="project-tech"
                                            className="input"
                                            aria-describedby="project-tech-hint"
                                            value={techInput}
                                            onChange={(e) =>
                                                setTechInput(e.target.value)
                                            }
                                            placeholder="React, Node.js"
                                        />
                                        <p
                                            className="field__hint"
                                            id="project-tech-hint"
                                        >
                                            Comma separated
                                        </p>
                                    </div>
                                    <div className="field">
                                        <label
                                            className="field__label"
                                            htmlFor="project-tag"
                                        >
                                            Tag
                                        </label>
                                        <input
                                            id="project-tag"
                                            className="input"
                                            value={tagInput}
                                            onChange={(e) =>
                                                setTagInput(e.target.value)
                                            }
                                            placeholder="e.g. E-Commerce"
                                        />
                                    </div>
                                </div>

                                <div className="form__row">
                                    <div className="field">
                                        <label
                                            className="field__label"
                                            htmlFor="project-live-url"
                                        >
                                            Live URL
                                        </label>
                                        <input
                                            id="project-live-url"
                                            className="input"
                                            value={form.live_url}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    live_url: e.target.value,
                                                })
                                            }
                                            placeholder="https://..."
                                            type="url"
                                        />
                                    </div>
                                    <div className="field">
                                        <label
                                            className="field__label"
                                            htmlFor="project-repo-url"
                                        >
                                            Repo URL
                                        </label>
                                        <input
                                            id="project-repo-url"
                                            className="input"
                                            value={form.repo_url}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    repo_url: e.target.value,
                                                })
                                            }
                                            placeholder="https://github.com/..."
                                            type="url"
                                        />
                                    </div>
                                </div>

                                <div className="field">
                                    <span className="field__label">
                                        Thumbnail
                                    </span>
                                    {imagePreview ? (
                                        <div className="preview">
                                            <img
                                                src={imagePreview}
                                                alt="Thumbnail preview"
                                            />
                                            <button
                                                type="button"
                                                className="icon-btn icon-btn--xs"
                                                aria-label="Remove image"
                                                style={{
                                                    background:
                                                        "var(--color-paper-hi)",
                                                }}
                                                onClick={() => {
                                                    setImagePreview("");
                                                    setImageFile(null);
                                                    setForm({
                                                        ...form,
                                                        thumbnail_url: "",
                                                    });
                                                }}
                                            >
                                                <X aria-hidden="true" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="dropzone">
                                            Click to upload an image
                                            <small>PNG, JPG or WEBP</small>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="sr-only"
                                            />
                                        </label>
                                    )}
                                </div>

                                <div className="field">
                                    <span className="field__label">
                                        App screenshots
                                    </span>
                                    <span className="field__hint">
                                        For mobile apps: up to {MAX_SHOTS} more
                                        screens, shown after the thumbnail in a
                                        row that scrolls sideways.
                                    </span>
                                    {shots.length > 0 && (
                                        <ul className="shots">
                                            {shots.map((shot, i) => (
                                                <li
                                                    key={shot.preview}
                                                    className="shots__item"
                                                >
                                                    <img
                                                        src={shot.preview}
                                                        alt={`Screenshot ${i + 1}`}
                                                    />
                                                    <div className="shots__tools">
                                                        <button
                                                            type="button"
                                                            className="icon-btn icon-btn--xs"
                                                            aria-label={`Move screenshot ${i + 1} left`}
                                                            onClick={() =>
                                                                moveShot(i, -1)
                                                            }
                                                            disabled={i === 0}
                                                        >
                                                            <ChevronLeft aria-hidden="true" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="icon-btn icon-btn--xs"
                                                            aria-label={`Remove screenshot ${i + 1}`}
                                                            onClick={() =>
                                                                setShots(
                                                                    shots.filter(
                                                                        (_, j) =>
                                                                            j !== i,
                                                                    ),
                                                                )
                                                            }
                                                        >
                                                            <X aria-hidden="true" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="icon-btn icon-btn--xs"
                                                            aria-label={`Move screenshot ${i + 1} right`}
                                                            onClick={() =>
                                                                moveShot(i, 1)
                                                            }
                                                            disabled={
                                                                i ===
                                                                shots.length - 1
                                                            }
                                                        >
                                                            <ChevronRight aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {shots.length < MAX_SHOTS && (
                                        <label className="dropzone">
                                            Click to add screenshots
                                            <small>
                                                {MAX_SHOTS - shots.length} more
                                                allowed, portrait works best
                                            </small>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={handleShotsChange}
                                                className="sr-only"
                                            />
                                        </label>
                                    )}
                                </div>

                                <label className="check">
                                    <input
                                        type="checkbox"
                                        checked={form.featured}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                featured: e.target.checked,
                                            })
                                        }
                                    />
                                    Mark as featured project
                                </label>

                                <label className="check">
                                    <input
                                        type="checkbox"
                                        checked={!!form.hidden}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                hidden: e.target.checked,
                                            })
                                        }
                                    />
                                    Hide from the site (kept here in the
                                    dashboard)
                                </label>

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
                                        aria-busy={isSubmitting}
                                    >
                                        {isSubmitting && (
                                            <span
                                                className="spinner"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {editing
                                            ? isEditing
                                                ? "Saving"
                                                : "Save changes"
                                            : isCreating
                                              ? "Adding"
                                              : "Add project"}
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
                        aria-labelledby="delete-dialog-title"
                    >
                        <div className="dialog__head">
                            <h2 id="delete-dialog-title">Delete project?</h2>
                        </div>
                        <div className="dialog__body">
                            <p>
                                This action cannot be undone. The project and
                                its image will be permanently removed.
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
                                    aria-busy={isDeleting}
                                    onClick={() => handleDelete(deleteId)}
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

/** "Client Projects" -> "Client projects": headings come from shared metadata
 *  that the public site renders in title case. */
function sentenceCase(text: string) {
    return text.charAt(0) + text.slice(1).toLowerCase();
}

/** One row of the project list. Identical in both sections, so it lives here
 *  rather than being duplicated per section. */
function ProjectRow({
    project,
    index,
    count,
    busy,
    isMoving,
    onMoveUp,
    onMoveDown,
    isDragging,
    dropEdge,
    onDragStart,
    onDragOver,
    onDrop,
    onDragEnd,
    onEdit,
    onDelete,
    onToggleHidden,
    compact = false,
    badge,
    actions,
}: {
    project: Project;
    index: number;
    count: number;
    busy: boolean;
    isMoving: boolean;
    onMoveUp: () => void;
    onMoveDown: () => void;
    isDragging: boolean;
    dropEdge?: "before" | "after";
    onDragStart: (e: React.DragEvent) => void;
    onDragOver: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent) => void;
    onDragEnd: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    onToggleHidden?: () => void;
    /** The homepage list: title, kind and badge only. */
    compact?: boolean;
    /** Replaces the Featured/Hidden badges. */
    badge?: ReactNode;
    /** Replaces the default actions. */
    actions?: ReactNode;
}) {
    const tech = project.tech_stack ?? [];
    // Only the grip starts a drag, so text in the row can still be selected
    // and the buttons and links still click normally.
    const [armed, setArmed] = useState(false);

    return (
        <li
            className="record"
            aria-busy={isMoving || undefined}
            data-hidden={project.hidden || undefined}
            data-dragging={isDragging || undefined}
            data-drop={dropEdge}
            draggable={armed && !busy}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onDragEnd={() => {
                setArmed(false);
                onDragEnd();
            }}
            onPointerUp={() => setArmed(false)}
        >
            <span
                className="record__grip"
                title="Drag to reorder"
                aria-hidden="true"
                onPointerDown={() => setArmed(true)}
                onPointerUp={() => setArmed(false)}
            >
                <GripVertical />
            </span>
            <div className="record__order">
                <button
                    type="button"
                    className="icon-btn record__move"
                    aria-label={`Move ${project.title} up`}
                    onClick={onMoveUp}
                    disabled={index === 0 || busy}
                >
                    <ChevronUp aria-hidden="true" />
                </button>
                <span className="record__index">
                    {String(index + 1).padStart(2, "0")}
                </span>
                <button
                    type="button"
                    className="icon-btn record__move"
                    aria-label={`Move ${project.title} down`}
                    onClick={onMoveDown}
                    disabled={index === count - 1 || busy}
                >
                    <ChevronDown aria-hidden="true" />
                </button>
            </div>

            <div className="record__thumb">
                {project.thumbnail_url ? (
                    <img
                        src={project.thumbnail_url}
                        alt={project.title}
                        draggable={false}
                    />
                ) : (
                    "No image"
                )}
            </div>

            <div className="record__main">
                <h3 className="record__title">
                    {project.title}
                    {badge !== undefined ? (
                        badge
                    ) : (
                        <>
                            {project.hidden && (
                                <span className="badge badge--muted">
                                    Hidden
                                </span>
                            )}
                            {project.featured && (
                                <span className="badge badge--accent">
                                    Featured
                                </span>
                            )}
                        </>
                    )}
                </h3>
                {project.tag && (
                    <p className="record__meta">{project.tag}</p>
                )}
                {!compact && (
                    <p className="record__desc">
                        {project.description || "No description."}
                    </p>
                )}
                {!compact && tech.length > 0 && (
                    <div className="record__tags">
                        {tech.slice(0, 3).map((t) => (
                            <span key={t} className="badge">
                                {t}
                            </span>
                        ))}
                        {tech.length > 3 && (
                            <span className="badge badge--muted">
                                +{tech.length - 3}
                            </span>
                        )}
                    </div>
                )}
            </div>

            <div className="record__actions">
                {actions ?? (
                <>
                {project.live_url && (
                    <a
                        className="btn btn--xs"
                        href={project.live_url}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Live site
                    </a>
                )}
                {project.repo_url && (
                    <a
                        className="btn btn--xs"
                        href={project.repo_url}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Repo
                    </a>
                )}
                {onToggleHidden && (
                    <button
                        type="button"
                        className="btn btn--xs"
                        aria-pressed={!!project.hidden}
                        aria-label={
                            project.hidden
                                ? `Show ${project.title} on the site`
                                : `Hide ${project.title} from the site`
                        }
                        onClick={onToggleHidden}
                        disabled={busy}
                    >
                        {project.hidden ? "Show" : "Hide"}
                    </button>
                )}
                <button type="button" className="btn btn--xs" onClick={onEdit}>
                    Edit
                </button>
                <button
                    type="button"
                    className="btn btn--xs btn--danger"
                    onClick={onDelete}
                >
                    Delete
                </button>
                </>
                )}
            </div>
        </li>
    );
}
