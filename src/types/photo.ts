export interface Photo {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  year?: number;
  location?: string;
  camera?: string;
  film?: string;
  description?: string;
  tags?: string[];
}

export interface PhotoDetails {
  alt: string;
  description: string | null;
  camera: string | null;
  film: string | null;
  location: string | null;
  takenYear: number | null;
  takenMonth: number | null;
  tags: string[];
}

export interface ArchivePhoto extends PhotoDetails {
  id: string;
  storageKey: string;
  width: number;
  height: number;
  sizeBytes: number;
  position: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPhoto extends Photo {
  details: PhotoDetails;
  isPublished: boolean;
  sizeBytes: number;
  format: string;
}
