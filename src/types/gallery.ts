import type { Photo } from "@/types/photo";

export interface GalleryRoll {
  photos: Photo[];
  total: number;
}

export type GalleryView = "editorial" | "contact-sheet";
