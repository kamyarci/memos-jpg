import type { Photo } from "@/types/photo";

export interface GalleryRoll {
  photos: Photo[];
  total: number;
  roll: number;
  hasMore: boolean;
}

export type GalleryView = "editorial" | "contact-sheet";
