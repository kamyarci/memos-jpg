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
      className="static m-0 flex h-auto max-h-none min-h-0 w-88 max-w-none shrink-0 flex-col border-0 bg-white p-0 font-mono text-xs text-ink backdrop:bg-ink/30 max-[1050px]:fixed max-[1050px]:inset-0 max-[1050px]:ml-auto max-[1050px]:h-dvh max-[1050px]:w-full max-[1050px]:max-w-md max-[1050px]:not-open:hidden max-[500px]:max-w-none"
    >
      <div className="flex shrink-0 items-center justify-between gap-4 pt-1.5 pb-3 max-[1050px]:min-h-12 max-[1050px]:px-6 max-[1050px]:pt-4 max-[500px]:px-4">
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
          className="-m-2 hidden cursor-pointer p-2 hover:opacity-50 max-[1050px]:block"
        >
          <X size={20} strokeWidth={1.5} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-3 pb-6 max-[1050px]:px-6 max-[500px]:px-4">
        <Image
          src={selected.previewUrl}
          alt={`Preview of ${file.name}`}
          width={400}
          height={300}
          unoptimized
          className="h-auto max-h-44 w-auto max-w-full max-[1050px]:max-h-[35dvh]"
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

      <div className="hidden shrink-0 px-6 pt-3 pb-5 max-[1050px]:block max-[1050px]:empty:hidden max-[500px]:px-4 [&>button]:w-full">
        {action}
      </div>
    </dialog>
  );
}
