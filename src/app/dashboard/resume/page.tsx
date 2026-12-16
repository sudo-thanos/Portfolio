"use client";

import { useEffect, useState } from "react";
import { FileText, Info, Plus, X } from "lucide-react";
import DashboardError, { errorMessage } from "@/components/DashboardError";
import {
    deleteResume,
    listResumes,
    setCurrentResume,
    uploadResume,
} from "@/lib/db";

import type { Resume } from "@/lib/types";

export default function ResumePage() {
    const [resumes, setResumes] = useState<Resume[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isFetching, setIsFetching] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [label, setLabel] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [settingCurrentId, setSettingCurrentId] = useState<string | null>(
        null,
    );

    const fetchResumes = async () => {
        setIsFetching(true);
        try {
            setResumes(await listResumes());
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        }
        setIsFetching(false);
    };

    useEffect(() => {
        fetchResumes();
    }, []);

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;
        setIsUploading(true);

        try {
            // Stores the blob and creates the row together, cleaning up the
            // blob if the row fails — so neither is left orphaned.
            await uploadResume(label, file);

            await fetchResumes();
            setShowForm(false);
            setLabel("");
            setFile(null);
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        } finally {
            setIsUploading(false);
        }
    };

    const setAsCurrent = async (id: string) => {
        setSettingCurrentId(id);
        try {
            // Clear-then-set, so two rows are never both current.
            await setCurrentResume(id);
            await fetchResumes();
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        } finally {
            setSettingCurrentId(null);
        }
    };

    const handleDelete = async (id: string) => {
        const resume = resumes.find((r) => r.id === id);
        if (!resume) return;

        setIsDeleting(true);
        try {
            // Removes the row, its stored file, and promotes a replacement if
            // this was the live CV.
            await deleteResume(resume);
            await fetchResumes();
            setDeleteId(null);
        } catch (err) {
            setError(errorMessage(err));
            console.error(err);
        } finally {
            setIsDeleting(false);
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <>
            <div className="app-head">
                <div>
                    <h1>Resume</h1>
                    <p>
                        {resumes.length} version
                        {resumes.length !== 1 ? "s" : ""} uploaded.
                    </p>
                </div>
                <div className="app-head__actions">
                    <button
                        type="button"
                        className="btn btn--primary btn--small"
                        onClick={() => setShowForm(true)}
                    >
                        <Plus aria-hidden="true" size={16} />
                        Upload resume
                    </button>
                </div>
            </div>

            <DashboardError
                message={error}
                onDismiss={() => setError(null)}
            />

            {/* Info banner */}
            <div className="alert">
                <Info aria-hidden="true" size={16} />
                <p>
                    Only the <strong>current</strong> resume will be served to
                    your portfolio visitors for download. Mark any version as
                    current to make it the active one.
                </p>
            </div>

            {/* List */}
            {isFetching ? (
                <ul className="records" aria-busy="true">
                    {Array.from({ length: 2 }).map((_, i) => (
                        <li key={i} className="record">
                            <span
                                className="skeleton skeleton--row"
                                style={{ width: "100%" }}
                            />
                        </li>
                    ))}
                </ul>
            ) : resumes.length === 0 ? (
                <div className="empty">
                    <strong>No resumes uploaded yet</strong>
                    <p>
                        Upload a PDF to offer it as a download on the site.
                    </p>
                    <button
                        type="button"
                        className="btn btn--primary btn--small"
                        onClick={() => setShowForm(true)}
                    >
                        Upload resume
                    </button>
                </div>
            ) : (
                <ul className="records">
                    {resumes.map((resume) => (
                        <li
                            key={resume.id}
                            className="record"
                            aria-busy={
                                settingCurrentId === resume.id || undefined
                            }
                        >
                            {/* PDF icon */}
                            <span className="record__icon" aria-hidden="true">
                                <FileText />
                            </span>

                            {/* Info */}
                            <div className="record__main">
                                <h3 className="record__title">
                                    {resume.label}
                                    {resume.is_current && (
                                        <span className="badge badge--accent">
                                            Current
                                        </span>
                                    )}
                                </h3>
                                <p className="record__meta">
                                    {resume.file_name}, uploaded{" "}
                                    {formatDate(resume.created_at)}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="record__actions">
                                {/* Preview */}
                                <a
                                    href={resume.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn--xs"
                                >
                                    View
                                </a>

                                {/* Set as current */}
                                {!resume.is_current && (
                                    <button
                                        type="button"
                                        className="btn btn--xs"
                                        onClick={() => setAsCurrent(resume.id)}
                                        disabled={!!settingCurrentId}
                                        aria-busy={
                                            settingCurrentId === resume.id ||
                                            undefined
                                        }
                                    >
                                        {settingCurrentId === resume.id && (
                                            <span
                                                className="spinner"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {settingCurrentId === resume.id
                                            ? "Setting"
                                            : "Set as current"}
                                    </button>
                                )}

                                {/* Delete */}
                                <button
                                    type="button"
                                    className="btn btn--xs btn--danger"
                                    onClick={() => setDeleteId(resume.id)}
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {/* Upload Modal */}
            {showForm && (
                <div
                    className="dialog-scrim"
                    onClick={(e) =>
                        e.target === e.currentTarget && setShowForm(false)
                    }
                >
                    <div
                        className="dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="resume-dialog-title"
                    >
                        <div className="dialog__head">
                            <h2 id="resume-dialog-title">Upload resume</h2>
                            <button
                                type="button"
                                className="icon-btn icon-btn--xs icon-btn--quiet"
                                aria-label="Close"
                                onClick={() => setShowForm(false)}
                            >
                                <X aria-hidden="true" />
                            </button>
                        </div>

                        <div className="dialog__body">
                            <form className="form" onSubmit={handleUpload}>
                                {/* Label */}
                                <div className="field">
                                    <label
                                        className="field__label"
                                        htmlFor="resume-label"
                                    >
                                        Label <small>(optional)</small>
                                    </label>
                                    <input
                                        id="resume-label"
                                        className="input"
                                        value={label}
                                        onChange={(e) =>
                                            setLabel(e.target.value)
                                        }
                                        placeholder="e.g. Resume 2025, Frontend version..."
                                        aria-describedby="resume-label-hint"
                                    />
                                    <p
                                        className="field__hint"
                                        id="resume-label-hint"
                                    >
                                        Defaults to the file name if left empty.
                                    </p>
                                </div>

                                {/* File upload */}
                                <div className="field">
                                    <span className="field__label">
                                        File <small>(required)</small>
                                    </span>
                                    {file ? (
                                        <div className="flex items-center gap-3">
                                            <span className="badge">PDF</span>
                                            <span
                                                className="min-w-0 flex-1"
                                                style={{
                                                    overflowWrap: "anywhere",
                                                }}
                                            >
                                                {file.name}
                                            </span>
                                            <button
                                                type="button"
                                                className="icon-btn icon-btn--xs icon-btn--quiet"
                                                aria-label="Remove file"
                                                onClick={() => setFile(null)}
                                            >
                                                <X aria-hidden="true" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="dropzone">
                                            Click to upload a PDF
                                            <small>PDF only</small>
                                            <input
                                                type="file"
                                                accept=".pdf"
                                                onChange={(e) =>
                                                    setFile(
                                                        e.target.files?.[0] ??
                                                            null,
                                                    )
                                                }
                                                className="sr-only"
                                                required
                                            />
                                        </label>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="dialog__foot">
                                    <button
                                        type="button"
                                        className="btn btn--small"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn--primary btn--small"
                                        disabled={isUploading || !file}
                                        aria-busy={isUploading || undefined}
                                    >
                                        {isUploading && (
                                            <span
                                                className="spinner"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {isUploading ? "Uploading" : "Upload"}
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
                        aria-labelledby="resume-delete-title"
                    >
                        <div className="dialog__head">
                            <h2 id="resume-delete-title">Delete resume?</h2>
                        </div>
                        <div className="dialog__body">
                            <p>
                                This will permanently delete the file from
                                storage and cannot be undone.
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
