"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { X } from "lucide-react";

import { ZoomableImage } from "@/components/admin/photos/ZoomableImage";
import { formatBytes } from "@/lib/format";
import type { AdminPhoto } from "@/types/photo";

const isOutside = ({ target, currentTarget }: MouseEvent) =>
  target === currentTarget || target === currentTarget.firstElementChild;

interface AdminLightboxProps {
  photo: AdminPhoto;
  index: number;
  total: number;
  onClose: () => void;
  onEdit: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function AdminLightbox({
  photo,
  index,
  total,
  onClose,
  onEdit,
  onPrevious,
  onNext,
}: AdminLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);

  const metadata = [photo.location, photo.camera, photo.film, photo.year]
    .filter(Boolean)
    .join(" / ");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Photograph viewer"
      onMouseDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onClick={(event) => {
        if (pressedOutside.current && isOutside(event)) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (total <= 1) return;

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          onPrevious();
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();
          onNext();
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-white p-8 text-ink max-[1050px]:p-6 max-[500px]:p-4"
    >
      <ZoomableImage
        photo={photo}
        header={
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-4">
              <span className="text-xl font-medium tracking-tight">
                memos.jpg
              </span>

              <span aria-live="polite" className="font-mono text-xs text-muted">
                [{String(index + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}]
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close photograph"
              className="cursor-pointer p-2 hover:opacity-50"
            >
              <X size={24} strokeWidth={1.5} />
            </button>
          </div>
        }
        caption={
          <div className="min-w-0 space-y-1 font-mono text-xs">
            <p>
              {photo.width} × {photo.height} / {photo.format} /{" "}
              {formatBytes(photo.sizeBytes)}
              {" / "}
              <button
                type="button"
                onClick={onEdit}
                className="-my-2 cursor-pointer py-2 underline underline-offset-4 hover:opacity-50"
              >
                edit details
              </button>
            </p>

            {metadata && <p className="text-muted">{metadata}</p>}
          </div>
        }
        navigation={
          total > 1 ? (
            <nav className="flex justify-between">
              <button
                type="button"
                onClick={onPrevious}
                className="cursor-pointer font-serif text-2xl italic hover:opacity-50"
              >
                ↜ rewind
              </button>

              <button
                type="button"
                onClick={onNext}
                className="cursor-pointer font-serif text-2xl italic hover:opacity-50"
              >
                advance ↝
              </button>
            </nav>
          ) : null
        }
      />
    </dialog>
  );
}
