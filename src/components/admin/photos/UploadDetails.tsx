"use client";

import Image from "next/image";
import type { ReactNode, Ref } from "react";
import { X } from "lucide-react";

import { PhotoDetailsFields } from "@/components/admin/photos/PhotoDetailsFields";
import { formatBytes } from "@/lib/format";
import {
  getStatusLabel,
  isEditable,
  type UploadEntry,
} from "@/lib/uploads/entry";

interface UploadDetailsProps {
  ref: Ref<HTMLDialogElement>;
  entries: UploadEntry[];
  selected: UploadEntry;
  tagSuggestions: string[];
  action: ReactNode;
  onClose: () => void;
  onNavigate: (direction: number) => void;
  onRemove: (entry: UploadEntry) => void;
  onInvalid: (entry: UploadEntry) => void;
}

export function UploadDetails({
  ref,
  entries,
  selected,
  tagSuggestions,
  action,
  onClose,
  onNavigate,
  onRemove,
  onInvalid,
}: UploadDetailsProps) {
  const { file, result, error } = selected;
  const position = entries.indexOf(selected) + 1;

  return (
    <dialog
      ref={ref}
      aria-label="Photograph details"
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col border-0 bg-white p-0 font-mono text-xs text-ink open:flex lg:static lg:flex lg:h-auto lg:min-h-0 lg:w-88 lg:shrink-0"
    >
      <div className="flex min-h-12 shrink-0 items-center justify-between gap-4 px-6 pt-4 pb-3 lg:min-h-0 lg:px-0 lg:pt-1.5">
        <p>
          {String(position).padStart(2, "0")} /{" "}
          {String(entries.length).padStart(2, "0")}
        </p>

        {entries.length > 1 && (
          <nav aria-label="Photographs" className="flex gap-5">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              className="-my-2 cursor-pointer py-2 text-muted hover:text-ink"
            >
              ← previous
            </button>

            <button
              type="button"
              onClick={() => onNavigate(1)}
              className="-my-2 cursor-pointer py-2 text-muted hover:text-ink"
            >
              next →
            </button>
          </nav>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="-m-2 cursor-pointer p-2 hover:opacity-50 lg:hidden"
        >
          <X size={20} strokeWidth={1.5} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6 lg:px-0 lg:pr-3">
        <Image
          src={selected.previewUrl}
          alt={`Preview of ${file.name}`}
          width={400}
          height={300}
          unoptimized
          className="h-auto max-h-[40dvh] w-auto max-w-full lg:max-h-44"
        />

        <div className="mt-4 flex items-start justify-between gap-4">
          <p className="min-w-0 break-words">{file.name}</p>

          {isEditable(selected) && (
            <button
              type="button"
              onClick={() => onRemove(selected)}
              className="-my-2 shrink-0 cursor-pointer py-2 text-muted hover:text-ink"
            >
              remove
            </button>
          )}
        </div>

        <p className="mt-1 text-muted">
          {formatBytes(file.size)}
          {result &&
            ` → ${formatBytes(result.sizeBytes)} / ${result.width} × ${result.height}`}
          {" / "}
          {getStatusLabel(selected)}
        </p>

        {error && (
          <p role="alert" className="mt-2 text-red-700">
            {error}
          </p>
        )}

        {entries.map((entry) => (
          <fieldset
            key={entry.key}
            hidden={entry !== selected}
            disabled={!isEditable(entry)}
            onInvalidCapture={(event) => {
              const firstInvalid =
                event.currentTarget.form?.querySelector("input:invalid");

              if (event.target === firstInvalid) onInvalid(entry);
            }}
            className="mt-5 min-w-0 disabled:opacity-50"
          >
            <legend className="sr-only">Details of {entry.file.name}</legend>

            <PhotoDetailsFields
              namePrefix={`${entry.key}.`}
              tagSuggestions={tagSuggestions}
            />
          </fieldset>
        ))}
      </div>

      <div className="shrink-0 px-6 pt-3 pb-5 empty:hidden lg:hidden">
        {action}
      </div>
    </dialog>
  );
}
