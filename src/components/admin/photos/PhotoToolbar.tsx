"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Plus } from "lucide-react";

import {
  deletePhotosAction,
  publishPhotosAction,
  unpublishPhotosAction,
  type PhotosActionResult,
} from "@/actions/photo.actions";
import type { AdminPhoto } from "@/types/photo";

const formatCount = (count: number) => String(count).padStart(2, "0");

const textButtonClass =
  "-mx-2 -my-3 px-2 py-3 cursor-pointer text-muted disabled:pointer-events-none disabled:opacity-50";

const primaryButtonClass =
  "min-h-[41px] cursor-pointer bg-ink px-5 py-3 text-white hover:opacity-80 disabled:pointer-events-none disabled:opacity-50";

const stickyHeaderClass =
  "sticky top-0 z-10 -mt-3 mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-white py-3 font-mono text-xs";

interface OrderToolbarProps {
  isSaving: boolean;
  error: string;
  onCancel: () => void;
  onSave: () => void;
}

export function OrderToolbar({
  isSaving,
  error,
  onCancel,
  onSave,
}: OrderToolbarProps) {
  return (
    <header className={stickyHeaderClass}>
      <p role="status" className="text-muted">
        {isSaving ? "saving order..." : "order changed"}

        {error && <span className="text-red-700"> / {error}</span>}
      </p>

      <div className="ml-auto flex items-center gap-6 max-[500px]:w-full max-[500px]:justify-between">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className={`${textButtonClass} hover:text-ink`}
        >
          cancel
        </button>

        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className={primaryButtonClass}
        >
          save order
        </button>
      </div>
    </header>
  );
}

interface PhotoToolbarProps {
  photos: AdminPhoto[];
  selection: AdminPhoto[] | null;
  onSelectionChange: (ids: string[] | null) => void;
}

export function PhotoToolbar({
  photos,
  selection,
  onSelectionChange,
}: PhotoToolbarProps) {
  const [isSaving, startSaving] = useTransition();
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const published = photos.filter((photo) => photo.isPublished).length;

  function changeSelection(ids: string[] | null) {
    setError("");
    onSelectionChange(ids);
  }

  function run(
    targets: AdminPhoto[],
    action: (ids: string[]) => Promise<PhotosActionResult>,
    progressVerb: string,
    doneVerb: string,
  ) {
    const ids = targets.map(({ id }) => id);

    setError("");
    setProgress(`${progressVerb} ${formatCount(ids.length)}...`);
    startSaving(async () => {
      const result: PhotosActionResult = await action(ids).catch(() => ({
        error: "Connection lost. Try again.",
        failedIds: ids,
      }));

      if (result.failedIds.length === 0) {
        onSelectionChange(null);
        return;
      }

      onSelectionChange(result.failedIds);
      setError(
        result.error ??
          `${formatCount(result.failedIds.length)} not ${doneVerb}. Try again.`,
      );
    });
  }

  function handleDelete(targets: AdminPhoto[]) {
    const subject =
      targets.length === 1 ? "1 photograph" : `${targets.length} photographs`;

    if (window.confirm(`Delete ${subject}? This cannot be undone.`)) {
      run(targets, deletePhotosAction, "deleting", "deleted");
    }
  }

  if (!selection) {
    return (
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <p className="text-muted">
          {formatCount(photos.length)} total
          {" / "}
          {formatCount(published)} published
          {" / "}
          {formatCount(photos.length - published)} drafts
        </p>

        <div className="ml-auto flex items-center gap-6 max-[500px]:w-full max-[500px]:justify-between">
          <button
            type="button"
            onClick={() => changeSelection([])}
            className={`${textButtonClass} hover:text-ink`}
          >
            select
          </button>

          <Link
            href="/admin/photos/new"
            className="inline-flex items-center gap-3 bg-ink px-5 py-3 text-white hover:opacity-80"
          >
            <Plus size={17} strokeWidth={1.5} />
            add photographs
          </Link>
        </div>
      </header>
    );
  }

  const drafts = selection.filter((photo) => !photo.isPublished);
  const online = selection.filter((photo) => photo.isPublished);
  const isAllSelected = selection.length === photos.length;

  return (
    <header className={stickyHeaderClass}>
      <p role="status" className="text-muted">
        {isSaving
          ? progress
          : `${formatCount(selection.length)} / ${formatCount(photos.length)} selected`}

        {error && <span className="text-red-700"> / {error}</span>}
      </p>

      <div className="ml-auto flex flex-wrap items-center gap-x-6 gap-y-3 max-[500px]:w-full max-[500px]:justify-between">
        <button
          type="button"
          onClick={() =>
            changeSelection(isAllSelected ? [] : photos.map(({ id }) => id))
          }
          disabled={isSaving}
          className={`${textButtonClass} hover:text-ink`}
        >
          {isAllSelected ? "none" : "all"}
        </button>

        <button
          type="button"
          onClick={() => changeSelection(null)}
          disabled={isSaving}
          className={`${textButtonClass} hover:text-ink`}
        >
          cancel
        </button>

        <button
          type="button"
          onClick={() => handleDelete(selection)}
          disabled={isSaving || selection.length === 0}
          className={`${textButtonClass} hover:text-red-700`}
        >
          delete
        </button>

        {online.length > 0 && (
          <button
            type="button"
            onClick={() =>
              run(online, unpublishPhotosAction, "unpublishing", "unpublished")
            }
            disabled={isSaving}
            className={`${textButtonClass} hover:text-ink`}
          >
            unpublish {formatCount(online.length)}
          </button>
        )}

        <button
          type="button"
          onClick={() =>
            run(drafts, publishPhotosAction, "publishing", "published")
          }
          disabled={isSaving || drafts.length === 0}
          className={`${primaryButtonClass} max-[500px]:w-full`}
        >
          publish {drafts.length > 0 && formatCount(drafts.length)}
        </button>
      </div>
    </header>
  );
}
