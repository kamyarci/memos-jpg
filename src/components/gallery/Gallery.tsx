"use client";

import { useState } from "react";

import { ContactSheet } from "@/components/gallery/ContactSheet";
import { EditorialGrid } from "@/components/gallery/EditorialGrid";
import { GalleryToolbar } from "@/components/gallery/GalleryToolbar";
import { Lightbox } from "@/components/gallery/Lightbox";

import type { GalleryView } from "@/types/gallery";
import type { Photo } from "@/types/photo";

interface GalleryProps {
  photos: Photo[];
}

export function Gallery({ photos }: GalleryProps) {
  const [view, setView] = useState<GalleryView>("editorial");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  function openPhoto(photo: Photo) {
    const index = photos.findIndex((item) => item.id === photo.id);

    if (index !== -1) {
      setSelectedIndex(index);
    }
  }

  function closePhoto() {
    setSelectedIndex(null);
  }

  function navigatePhoto(direction: number) {
    setSelectedIndex((current) => {
      if (current === null || photos.length === 0) return null;

      return (current + direction + photos.length) % photos.length;
    });
  }

  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <>
      <GalleryToolbar
        photoCount={photos.length}
        view={view}
        onViewChange={setView}
      />

      {view === "editorial" ? (
        <EditorialGrid photos={photos} onPhotoSelect={openPhoto} />
      ) : (
        <ContactSheet photos={photos} onPhotoSelect={openPhoto} />
      )}

      {selectedPhoto && selectedIndex !== null && (
        <Lightbox
          photo={selectedPhoto}
          index={selectedIndex}
          total={photos.length}
          onClose={closePhoto}
          onPrevious={() => navigatePhoto(-1)}
          onNext={() => navigatePhoto(1)}
        />
      )}
    </>
  );
}
