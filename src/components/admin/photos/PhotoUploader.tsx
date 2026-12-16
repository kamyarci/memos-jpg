"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type SubmitEvent,
} from "react";

import {
  UploadItem,
  type UploadEntry,
} from "@/components/admin/photos/UploadItem";
import { acceptedImageTypes, maxUploadBytes } from "@/data/upload-rules";
import { formatBytes } from "@/lib/format";
import { completeUpload, sendFile, UploadError } from "@/lib/uploads/client";

const simultaneousUploads = 2;

function getFileProblem(file: File) {
  if (!acceptedImageTypes.some((type) => type === file.type)) {
    return "not a JPEG, PNG or WebP image";
  }

  if (file.size === 0) return "empty file";

  if (file.size > maxUploadBytes) {
    return `larger than ${formatBytes(maxUploadBytes)}`;
  }

  return null;
}

function getDetails(form: FormData, prefix: string) {
  const details: Record<string, string> = {};

  for (const [name, value] of form) {
    if (name.startsWith(prefix) && typeof value === "string") {
      details[name.slice(prefix.length)] = value;
    }
  }

  return details;
}

export function PhotoUploader() {
  const [entries, setEntries] = useState<UploadEntry[]>([]);
  const [refused, setRefused] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const previewUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = previewUrls.current;

    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function addFiles(files: File[]) {
    const problems: string[] = [];
    const added: UploadEntry[] = [];

    for (const file of files) {
      const problem = getFileProblem(file);

      if (problem) {
        problems.push(`${file.name}: ${problem}`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);

      added.push({
        key: crypto.randomUUID(),
        file,
        previewUrl,
        status: "ready",
        progress: 0,
      });
    }

    setRefused(problems);
    setEntries((current) => [...current, ...added]);
  }

  function updateEntry(key: string, changes: Partial<UploadEntry>) {
    setEntries((current) =>
      current.map((entry) =>
        entry.key === key ? { ...entry, ...changes } : entry,
      ),
    );
  }

  function removeEntry({ key, previewUrl }: UploadEntry) {
    URL.revokeObjectURL(previewUrl);
    previewUrls.current.delete(previewUrl);
    setEntries((current) => current.filter((entry) => entry.key !== key));
  }

  async function saveEntry(
    { key, file, uploadId }: UploadEntry,
    details: Record<string, string>,
  ) {
    try {
      if (!uploadId) {
        updateEntry(key, { status: "sending", progress: 0 });

        uploadId = await sendFile(file, (progress) =>
          updateEntry(key, { progress }),
        );
      }

      updateEntry(key, { status: "optimizing", uploadId });

      const result = await completeUpload(uploadId, details);

      updateEntry(key, { status: "saved", result });
    } catch (error) {
      const isKnown = error instanceof UploadError;

      updateEntry(key, {
        status: "failed",
        error: isKnown ? error.message : "Something went wrong. Try again.",
        ...(isKnown && error.status === 422 && { uploadId: undefined }),
      });
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) return;

    const form = new FormData(event.currentTarget);

    const queue = pending.map((entry) => ({
      entry,
      details: getDetails(form, `${entry.key}.`),
    }));

    setIsSaving(true);
    queue.forEach(({ entry }) =>
      updateEntry(entry.key, { status: "waiting", error: undefined }),
    );

    async function work() {
      for (let next = queue.shift(); next; next = queue.shift()) {
        await saveEntry(next.entry, next.details);
      }
    }

    await Promise.all(Array.from({ length: simultaneousUploads }, work));

    setIsSaving(false);
  }

  function handleDrag(event: DragEvent) {
    event.preventDefault();
    setIsDragging(true);
  }

  const pending = entries.filter(
    ({ status }) => status === "ready" || status === "failed",
  );
  const savedCount = entries.filter(({ status }) => status === "saved").length;

  return (
    <form onSubmit={handleSubmit}>
      <label
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          addFiles(Array.from(event.dataTransfer.files));
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed px-6 py-16 text-center focus-within:border-ink hover:border-ink ${
          isDragging ? "border-ink bg-ink/5" : "border-ink/40"
        }`}
      >
        <span className="font-serif text-4xl italic">
          {isDragging ? "let go." : "drop photographs here."}
        </span>

        <span className="font-mono text-xs text-muted">
          or choose files / JPEG, PNG, WebP / up to{" "}
          {formatBytes(maxUploadBytes)}
        </span>

        <input
          type="file"
          multiple
          accept={acceptedImageTypes.join(",")}
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
          className="sr-only"
        />
      </label>

      {refused.length > 0 && (
        <ul role="alert" className="mt-4 font-mono text-xs text-red-700">
          {refused.map((message, index) => (
            <li key={index}>{message}</li>
          ))}
        </ul>
      )}

      {entries.length > 0 && (
        <ul className="mt-8">
          {entries.map((entry) => (
            <UploadItem
              key={entry.key}
              entry={entry}
              onRemove={() => removeEntry(entry)}
            />
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-6 font-mono text-xs">
        {(isSaving || pending.length > 0) && (
          <button
            type="submit"
            disabled={isSaving}
            className="cursor-pointer bg-ink px-4 py-3 text-sm text-paper hover:bg-ink/85 disabled:cursor-wait disabled:opacity-50"
          >
            {isSaving
              ? "saving..."
              : `save ${pending.length} as ${pending.length === 1 ? "draft" : "drafts"} →`}
          </button>
        )}

        {savedCount > 0 && !isSaving && (
          <Link href="/admin/photos" className="hover:underline">
            view photographs →
          </Link>
        )}
      </div>
    </form>
  );
}
