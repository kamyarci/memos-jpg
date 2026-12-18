import type { Photo } from "@/types/photo";

export interface GalleryRoll {
  photos: Photo[];
  total: number;
}

export type GalleryView = "editorial" | "contact-sheet" | "strip";

export interface GalleryProps {
  initialRoll: GalleryRoll;
}

export interface GalleryToolbarProps {
  photoCount: number;
  view: GalleryView;
  onViewChange: (view: GalleryView) => void;
}

export interface EditorialGridProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
}

export type EditorialItem = Photo | "intro" | "note" | null;

export interface HorizontalGalleryProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
}

export interface PhotoStripProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
  onEndReached: () => void;
}

export interface PhotoFrameProps {
  photo: Photo;
  onPhotoSelect: (photo: Photo) => void;
}

export interface ContactSheetProps {
  photos: Photo[];
  onPhotoSelect: (photo: Photo) => void;
  variant?: "gallery" | "archive";
}

export interface RollNavigationProps {
  roll: number;
  loaded: number;
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  onAdvance: () => void;
}

export interface Album {
  id: string;
  name: string;
  photos: Photo[];
}

export interface PhotoArchiveProps {
  photos: Photo[];
}

export interface LightboxProps {
  photo: Photo;
  index: number;
  total: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export interface EditorialTextProps {
  variant: "intro" | "note";
}
