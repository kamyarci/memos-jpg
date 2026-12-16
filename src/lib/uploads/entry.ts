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

const statusLabels: Record<UploadEntry["status"], string> = {
  ready: "ready",
  waiting: "waiting...",
  sending: "sending",
  optimizing: "optimizing...",
  saved: "saved as draft",
  failed: "not saved",
};

export function getStatusLabel({ status, progress }: UploadEntry) {
  const label = statusLabels[status];

  return status === "sending"
    ? `${label} ${Math.round(progress * 100)}%`
    : label;
}

export const isEditable = ({ status }: UploadEntry) =>
  status === "ready" || status === "failed";

export function getOverallProgress(entries: UploadEntry[]) {
  const done = entries.reduce((total, { status, progress }) => {
    if (status === "saved") return total + 1;
    if (status === "optimizing") return total + 0.5;
    if (status === "sending") return total + progress / 2;

    return total;
  }, 0);

  return entries.length > 0 ? done / entries.length : 0;
}
