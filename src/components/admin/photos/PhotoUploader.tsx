"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type SubmitEvent,
} from "react";
import { flushSync } from "react-dom";

import { UploadDetails } from "@/components/admin/photos/UploadDetails";
import { UploadSheet } from "@/components/admin/photos/UploadSheet";
import { acceptedImageTypes, maxUploadBytes } from "@/data/upload-rules";
import { formatBytes, formatNumber } from "@/lib/format";
import { completeUpload, sendFile, UploadError } from "@/lib/uploads/client";
import {
  getOverallProgress,
  isEditable,
  type UploadEntry,
} from "@/lib/uploads/entry";

const simultaneousUploads = 2;
const sidePanelQuery = "(width > 1050px)";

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

interface PhotoUploaderProps {
  tagSuggestions: string[];
}

export function PhotoUploader({ tagSuggestions }: PhotoUploaderProps) {
  const [entries, setEntries] = useState<UploadEntry[]>([]);
  const [refused, setRefused] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedKey, setSelectedKey] = useState("");
  const previewUrls = useRef(new Set<string>());
  const detailsRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const urls = previewUrls.current;

    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    const sidePanel = window.matchMedia(sidePanelQuery);
    const closeDetails = () => detailsRef.current?.close();

    sidePanel.addEventListener("change", closeDetails);

    return () => sidePanel.removeEventListener("change", closeDetails);
  }, []);

  useEffect(() => {
    if (!isSaving) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();

    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [isSaving]);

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

  function openDetails(entry: UploadEntry) {
    flushSync(() => setSelectedKey(entry.key));

    const details = detailsRef.current;

    if (
      details &&
      !details.open &&
      !window.matchMedia(sidePanelQuery).matches
    ) {
      details.showModal();
    }
  }

  function navigate(direction: number) {
    const index = entries.indexOf(selected) + direction;

    setSelectedKey(entries[(index + entries.length) % entries.length].key);
  }

  function removeEntry({ key, previewUrl }: UploadEntry) {
    if (key === selected.key) {
      const index = entries.indexOf(selected);

      setSelectedKey((entries[index + 1] ?? entries[index - 1])?.key ?? "");
      detailsRef.current?.close();
    }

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

      updateEntry(key, { status: "uploaded", result });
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

    detailsRef.current?.close();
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
    if (!event.dataTransfer.types.includes("Files")) return;

    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return;

    event.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  const isEmpty = entries.length === 0;
  const selected = entries.find(({ key }) => key === selectedKey) ?? entries[0];
  const pending = entries.filter(isEditable);
  const failedCount = entries.filter(
    ({ status }) => status === "failed",
  ).length;
  const savedCount = entries.filter(
    ({ status }) => status === "uploaded",
  ).length;

  const saveButton = (isSaving || pending.length > 0) && (
    <button
      type="submit"
      disabled={isSaving}
      className="cursor-pointer bg-ink px-5 py-3 font-mono text-sm text-white hover:bg-ink/85 disabled:cursor-wait disabled:opacity-50 max-[500px]:w-full"
    >
      {isSaving
        ? "saving..."
        : `upload ${pending.length} ${
            pending.length === 1 ? "photograph" : "photographs"
          }`}
    </button>
  );

  return (
    <main
      className={
        isEmpty
          ? "mx-auto w-full max-w-[480px] px-6 pt-20 pb-16 max-[500px]:px-4 max-[500px]:pt-10"
          : "h-[calc(100dvh-5.75rem)] min-h-96 px-6 pb-5 max-[500px]:h-[calc(100dvh-7rem)] max-[500px]:px-4"
      }
    >
      <form
        onSubmit={handleSubmit}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={isEmpty ? "" : "flex h-full flex-col"}
      >
        <div
          className={
            isEmpty
              ? ""
              : "flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-5"
          }
        >
          <h1
            className={`font-sans font-bold tracking-[-0.06em] ${
              isEmpty ? "mb-8 text-4xl" : "text-2xl"
            }`}
          >
            Upload photographs
          </h1>

          <label className="group flex cursor-pointer flex-col gap-3">
            <span
              className={`flex items-center justify-center gap-3 font-mono group-focus-within:outline-2 group-focus-within:outline-offset-2 group-focus-within:outline-ink ${
                isEmpty ? "px-4 py-3 text-sm" : "px-4 py-2 text-xs"
              } ${
                isDragging
                  ? "bg-ink/70 text-white"
                  : isEmpty
                    ? "bg-ink text-white hover:bg-ink/85"
                    : "border border-ink/25 hover:border-ink"
              }`}
            >
              <span aria-hidden="true">+</span>

              {isDragging
                ? "drop photographs"
                : isEmpty
                  ? "choose photographs"
                  : "add photographs"}
            </span>

            <input
              type="file"
              multiple
              aria-label="Choose photographs"
              accept={acceptedImageTypes.join(",")}
              onChange={(event) => {
                addFiles(Array.from(event.target.files ?? []));
                event.target.value = "";
              }}
              className="sr-only"
            />

            {isEmpty && (
              <span className="space-y-1 text-center font-mono text-xs text-muted">
                <span className="block">or drag and drop files</span>

                <span className="block">
                  JPEG, PNG, WebP / up to {formatBytes(maxUploadBytes)}
                </span>
              </span>
            )}
          </label>
        </div>

        {refused.length > 0 && (
          <ul
            role="alert"
            className={`space-y-1 font-mono text-xs text-red-700 ${
              isEmpty ? "mt-5" : "max-h-20 shrink-0 overflow-y-auto pb-4"
            }`}
          >
            {refused.map((message, index) => (
              <li key={index}>{message}</li>
            ))}
          </ul>
        )}

        {selected && (
          <>
            <div className="-ml-1.5 flex min-h-0 flex-1 gap-10 max-[1050px]:-mr-1.5 max-[1050px]:gap-0 max-[500px]:mr-0">
              <UploadSheet
                entries={entries}
                selectedKey={selected.key}
                onSelect={openDetails}
                onRemove={removeEntry}
              />

              <UploadDetails
                ref={detailsRef}
                entries={entries}
                selected={selected}
                tagSuggestions={tagSuggestions}
                action={saveButton}
                onClose={() => detailsRef.current?.close()}
                onNavigate={navigate}
                onRemove={removeEntry}
                onInvalid={openDetails}
              />
            </div>

            <div className="flex min-h-16 shrink-0 items-center gap-x-8 gap-y-3 border-t border-ink/25 pt-4 font-mono text-xs max-[500px]:min-h-0 max-[500px]:flex-col max-[500px]:items-stretch">
              <p role="status">
                {isSaving || savedCount > 0
                  ? `${formatNumber(savedCount)} / ${formatNumber(entries.length)} uploaded`
                  : `${formatNumber(entries.length)} selected`}

                {failedCount > 0 && (
                  <span className="text-red-700">
                    {" / "}
                    {formatNumber(failedCount)} not uploaded
                  </span>
                )}
              </p>

              <div className="flex-1">
                {(isSaving || savedCount > 0) && (
                  <progress
                    value={getOverallProgress(entries)}
                    aria-label="Overall progress"
                    className="block h-1 w-full appearance-none bg-ink/15 [&::-moz-progress-bar]:bg-ink [&::-webkit-progress-bar]:bg-ink/15 [&::-webkit-progress-value]:bg-ink"
                  />
                )}
              </div>

              {savedCount > 0 && !isSaving && (
                <Link
                  href="/admin/photos"
                  className="w-fit text-muted hover:text-ink"
                >
                  view photographs ›
                </Link>
              )}

              {saveButton}
            </div>
          </>
        )}
      </form>

      {isEmpty && (
        <Link
          href="/admin/photos"
          className="mt-8 block w-fit font-mono text-xs text-muted hover:text-ink"
        >
          ‹ back to photographs
        </Link>
      )}
    </main>
  );
}
