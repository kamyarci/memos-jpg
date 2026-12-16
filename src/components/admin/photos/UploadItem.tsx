"use client";

import Image from "next/image";
import { X } from "lucide-react";

import { PhotoDetailsFields } from "@/components/admin/photos/PhotoDetailsFields";
import { formatBytes } from "@/lib/format";
import type { UploadedPhoto } from "@/lib/uploads/client";

export interface UploadEntry {
  key: string;
  file: File;
  previewUrl: string;
  status: "ready" | "waiting" | "sending" | "optimizing" | "saved" | "failed";
  progress: number;
  error?: string;
  uploadId?: string;
  result?: UploadedPhoto;
}

interface UploadItemProps {
  entry: UploadEntry;
  onRemove: () => void;
}

const statusLabels: Record<UploadEntry["status"], string> = {
  ready: "ready",
  waiting: "waiting...",
  sending: "sending",
  optimizing: "optimizing...",
  saved: "saved as draft",
  failed: "not saved",
};

export function UploadItem({ entry, onRemove }: UploadItemProps) {
  const { file, status, progress, result } = entry;

  const percent = Math.round(progress * 100);
  const isEditable = status === "ready" || status === "failed";

  return (
    <li className="space-y-5 border-t border-ink/25 py-6 font-mono text-xs">
      <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
        <Image
          src={entry.previewUrl}
          alt={`Preview of ${file.name}`}
          width={400}
          height={300}
          unoptimized
          className="h-auto max-h-36 w-full object-contain object-left-top"
        />

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 break-words">{file.name}</p>

            {isEditable && (
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove ${file.name}`}
                className="-m-2 shrink-0 cursor-pointer p-2 hover:opacity-50"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            )}
          </div>

          <p className="mt-2 text-muted">
            {formatBytes(file.size)}

            {result &&
              ` → ${formatBytes(result.sizeBytes)} / ${result.width} × ${result.height}`}
          </p>

          <p className="mt-3" role="status">
            [{statusLabels[status]}]
          </p>

          {status === "sending" && (
            <div className="mt-3 flex items-center gap-3">
              <progress
                value={percent}
                max={100}
                aria-label={`Sending ${file.name}`}
                className="h-1 w-full appearance-none bg-ink/15 [&::-moz-progress-bar]:bg-ink [&::-webkit-progress-bar]:bg-ink/15 [&::-webkit-progress-value]:bg-ink"
              />

              <span className="w-10 shrink-0 text-right">{percent}%</span>
            </div>
          )}

          {entry.error && (
            <p role="alert" className="mt-2 text-red-700">
              {entry.error}
            </p>
          )}
        </div>
      </div>

      {status !== "saved" && (
        <details className="w-full">
          <summary className="w-fit cursor-pointer text-muted hover:text-ink">
            details (optional)
          </summary>

          <fieldset
            disabled={!isEditable}
            onInvalidCapture={(event) => {
              event.currentTarget.closest("details")!.open = true;
            }}
            className="mt-5 min-w-0 disabled:opacity-50"
          >
            <PhotoDetailsFields namePrefix={`${entry.key}.`} />
          </fieldset>
        </details>
      )}
    </li>
  );
}
