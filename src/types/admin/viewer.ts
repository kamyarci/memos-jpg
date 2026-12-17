import type { ReactNode } from "react";

import type { AdminPhoto, Photo } from "@/types/photo";

export interface AdminLightboxProps {
  photo: AdminPhoto;
  index: number;
  total: number;
  onClose: () => void;
  onEdit: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export interface ZoomableImageProps {
  photo: Photo;
  header?: ReactNode;
  caption?: ReactNode;
  navigation?: ReactNode;
}

export interface Point {
  x: number;
  y: number;
}

export interface Viewport {
  width: number;
  height: number;
  pixelRatio: number;
}

export interface ScreenPosition {
  clientX: number;
  clientY: number;
}
