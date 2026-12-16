"use client";

import Image from "next/image";
import { useState } from "react";

import { AdminLightbox } from "@/components/admin/photos/AdminLightbox";
import { formatBytes } from "@/lib/format";
import type { AdminPhoto } from "@/types/photo";

interface PhotoGridProps {
  photos: AdminPhoto[];
}

const getStatus = (photo: AdminPhoto) =>
  photo.isPublished ? "published" : "draft";

export function PhotoGrid({ photos }: PhotoGridProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  function navigatePhoto(direction: number) {
    setSelectedIndex((current) =>
      current === null
        ? null
        : (current + direction + photos.length) % photos.length,
    );
  }

  return (
    <>
      <ul className="grid grid-cols-1 items-start gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <li key={photo.id} className="min-w-0">
            <button
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`View photograph ${index + 1}`}
              className="block w-full cursor-zoom-in"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                unoptimized
                className="block h-auto w-full"
              />
            </button>

            <div className="mt-3 space-y-1 font-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <span>[{String(index + 1).padStart(2, "0")}]</span>

                <span className="text-muted">{getStatus(photo)}</span>
              </div>

              <p className="text-muted">
                {photo.width} × {photo.height}
                {" / "}
                {formatBytes(photo.sizeBytes)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      {selectedPhoto && selectedIndex !== null && (
        <AdminLightbox
          photo={selectedPhoto}
          index={selectedIndex}
          total={photos.length}
          onClose={() => setSelectedIndex(null)}
          onPrevious={() => navigatePhoto(-1)}
          onNext={() => navigatePhoto(1)}
        />
      )}
    </>
  );
}
