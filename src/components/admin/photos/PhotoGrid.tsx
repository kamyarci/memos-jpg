"use client";

import Image from "next/image";
import { useState, useTransition } from "react";

import { deletePhotoAction } from "@/actions/photo.actions";
import { AdminLightbox } from "@/components/admin/photos/AdminLightbox";
import type { AdminPhoto } from "@/types/photo";

interface PhotoGridProps {
  photos: AdminPhoto[];
}

const getStatus = (photo: AdminPhoto) =>
  photo.isPublished ? "published" : "draft";

interface PhotoCaptionProps {
  photo: AdminPhoto;
  number: string;
}

function PhotoCaption({ photo, number }: PhotoCaptionProps) {
  const [isDeleting, startDeleting] = useTransition();
  const [error, setError] = useState("");

  function handleDelete() {
    if (!window.confirm(`Delete photograph ${number}? This cannot be undone.`))
      return;

    setError("");
    startDeleting(async () => {
      const result = await deletePhotoAction(photo.id).catch(() => ({
        error: "Connection lost. Try again.",
      }));

      if (result.error) setError(result.error);
    });
  }

  return (
    <div>
      <div className="mt-2 flex items-center justify-center gap-3 font-mono text-xs">
        <p>
          [{number}]{" "}
          <span className="text-muted">
            {isDeleting ? "deleting" : getStatus(photo)}
          </span>
        </p>

        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          aria-label={`Delete photograph ${number}`}
          className="shrink-0 cursor-pointer text-muted hover:text-red-700 disabled:pointer-events-none disabled:opacity-50"
        >
          delete
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-1 text-center font-mono text-xs text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function PhotoGrid({ photos }: PhotoGridProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedIndex = photos.findIndex(({ id }) => id === selectedId);
  const selectedPhoto = photos[selectedIndex];

  function navigatePhoto(direction: number) {
    const index = (selectedIndex + direction + photos.length) % photos.length;

    setSelectedId(photos[index].id);
  }

  return (
    <>
      <ul className="grid grid-cols-2 items-start gap-x-6 gap-y-8 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {photos.map((photo, index) => (
          <li key={photo.id} className="min-w-0">
            <button
              type="button"
              onClick={() => setSelectedId(photo.id)}
              aria-label={`View photograph ${index + 1}`}
              className="flex aspect-[4/3] w-full cursor-zoom-in items-center justify-center"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                unoptimized
                className="h-full w-full object-contain"
              />
            </button>

            <PhotoCaption
              photo={photo}
              number={String(index + 1).padStart(2, "0")}
            />
          </li>
        ))}
      </ul>

      {selectedPhoto && (
        <AdminLightbox
          photo={selectedPhoto}
          index={selectedIndex}
          total={photos.length}
          onClose={() => setSelectedId(null)}
          onPrevious={() => navigatePhoto(-1)}
          onNext={() => navigatePhoto(1)}
        />
      )}
    </>
  );
}
