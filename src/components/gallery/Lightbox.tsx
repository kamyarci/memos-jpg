"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import type { Photo } from "@/types/photo";

interface LightboxProps {
  photo: Photo;
  index: number;
  total: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  label?: string;
  details?: string;
  children?: ReactNode;
}

export function Lightbox({
  photo,
  index,
  total,
  onClose,
  onPrevious,
  onNext,
  label = photo.id,
  details,
  children,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  const metadata = [photo.location, photo.camera, photo.film, photo.year]
    .filter(Boolean)
    .join(" / ");

  return (
    <dialog
      ref={dialogRef}
      aria-label="Photograph viewer"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          onPrevious();
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();
          onNext();
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden border-0 bg-paper p-8 text-ink open:flex max-[1050px]:p-6 max-[500px]:p-4"
    >
      <header className="flex items-center justify-between gap-4 font-mono text-xs">
        <span>memos.jpg / [{label}]</span>

        <span aria-live="polite">
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(total).padStart(2, "0")}
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close photograph"
          className="cursor-pointer p-2"
        >
          <X size={24} strokeWidth={1.5} />
        </button>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-1 items-center gap-8 py-4 max-[1050px]:gap-2 max-[500px]:grid-cols-2 max-[500px]:grid-rows-[minmax(0,1fr)_auto]">
        <button
          type="button"
          onClick={onPrevious}
          aria-label="Previous photograph"
          className="cursor-pointer justify-self-start p-2"
        >
          <ChevronLeft size={24} strokeWidth={1.5} />
        </button>

        <div className="relative h-full min-h-0 w-full max-[500px]:order-first max-[500px]:col-span-2">
          {children ?? (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          )}
        </div>

        <button
          type="button"
          onClick={onNext}
          aria-label="Next photograph"
          className="cursor-pointer justify-self-end p-2"
        >
          <ChevronRight size={24} strokeWidth={1.5} />
        </button>
      </div>

      <footer className="flex flex-wrap items-end justify-between gap-4 font-mono text-xs">
        <div className="min-w-0 space-y-2 break-words">
          <p>[{label}]</p>

          {details && <p className="text-muted">{details}</p>}

          {metadata && <p className="text-muted">{metadata}</p>}
        </div>

        <span className="text-muted max-[1050px]:hidden">
          ‹ › navigate / esc close
        </span>
      </footer>
    </dialog>
  );
}
