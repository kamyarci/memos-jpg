"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type SubmitEvent,
} from "react";
import { X } from "lucide-react";

import { updatePhotoAction } from "@/actions/photo.actions";
import { PhotoDetailsFields } from "@/components/admin/photos/PhotoDetailsFields";
import type { AdminPhoto } from "@/types/photo";

const getValues = (form: HTMLFormElement | null) =>
  form ? JSON.stringify([...new FormData(form)]) : "";

interface PhotoEditorProps {
  photo: AdminPhoto;
  index: number;
  tagSuggestions: string[];
  onClose: () => void;
}

export function PhotoEditor({
  photo,
  index,
  tagSuggestions,
  onClose,
}: PhotoEditorProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const initialValues = useRef("");
  const pressedOutside = useRef(false);
  const [error, setError] = useState("");
  const [isSaving, startSaving] = useTransition();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();
    initialValues.current = getValues(formRef.current);

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function requestClose() {
    if (isSaving) return;

    const hasChanges = getValues(formRef.current) !== initialValues.current;

    if (!hasChanges || window.confirm("Discard your changes?")) {
      onClose();
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) return;

    const details = Object.fromEntries(new FormData(event.currentTarget));

    setError("");
    startSaving(async () => {
      const result = await updatePhotoAction(photo.id, details).catch(() => ({
        error: "Connection lost. Try again.",
      }));

      if (result.error) setError(result.error);
      else onClose();
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Edit photograph ${index + 1}`}
      onMouseDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget) {
          requestClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      className="fixed inset-0 m-0 ml-auto h-dvh max-h-none w-full max-w-md border-0 bg-white p-0 font-mono text-xs text-ink backdrop:bg-ink/30 max-[500px]:max-w-none"
    >
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="flex h-full flex-col"
      >
        <header className="flex shrink-0 items-center justify-between gap-4 px-6 pt-5 pb-4 max-[500px]:px-4">
          <h2>
            [{String(index + 1).padStart(2, "0")}]{" "}
            <span className="text-muted">edit details</span>
          </h2>

          <button
            type="button"
            onClick={requestClose}
            disabled={isSaving}
            aria-label="Close editor"
            className="-m-2 cursor-pointer p-2 hover:opacity-50 disabled:opacity-30"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6 max-[500px]:px-4">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            unoptimized
            className="h-auto max-h-[30dvh] w-auto max-w-full"
          />

          <fieldset
            disabled={isSaving}
            className="mt-5 min-w-0 disabled:opacity-50"
          >
            <legend className="sr-only">Photograph details</legend>

            <PhotoDetailsFields
              details={photo.details}
              tagSuggestions={tagSuggestions}
            />
          </fieldset>
        </div>

        <footer className="shrink-0 border-t border-ink/25 px-6 py-4 max-[500px]:px-4">
          {error && (
            <p role="alert" className="mb-3 text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={requestClose}
              disabled={isSaving}
              className="-mx-2 -my-3 cursor-pointer px-2 py-3 text-muted hover:text-ink disabled:pointer-events-none disabled:opacity-50"
            >
              cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="cursor-pointer bg-ink px-5 py-3 text-white hover:opacity-80 disabled:pointer-events-none disabled:opacity-50"
            >
              {isSaving ? "saving..." : "save changes"}
            </button>
          </div>
        </footer>
      </form>
    </dialog>
  );
}
