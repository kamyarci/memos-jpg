"use client";

import { useState } from "react";

import { ContactSheet } from "@/components/gallery/ContactSheet";
import { EditorialGrid } from "@/components/gallery/EditorialGrid";
import { GalleryToolbar } from "@/components/gallery/GalleryToolbar";

import type { GalleryView } from "@/types/gallery";
import type { Photo } from "@/types/photo";

interface GalleryProps {
  photos: Photo[];
}

export function Gallery({ photos }: GalleryProps) {
  const [view, setView] = useState<GalleryView>("editorial");

  return (
    <>
      <GalleryToolbar photoCount={photos.length} view={view} onViewChange={setView} />

      {view === "editorial" ? <EditorialGrid photos={photos} /> : <ContactSheet photos={photos} />}
    </>
  );
}
