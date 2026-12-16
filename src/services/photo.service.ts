import "server-only";

import {
  findPhotoById,
  findPhotos,
  updatePhotoById,
} from "@/repositories/photo.repository";
import { photoIdSchema } from "@/schemas/photo.schema";
import type { ArchivePhoto, PhotoDetails } from "@/types/photo";

// Callers must check permissions first (requireAdmin). RLS is the second lock.

export async function getArchiveSummary() {
  const photos = await findPhotos();
  const published = photos.filter((photo) => photo.isPublished).length;

  return {
    total: photos.length,
    published,
    drafts: photos.length - published,
  };
}

export async function getArchivePhotos(): Promise<ArchivePhoto[]> {
  return findPhotos();
}

export async function getArchivePhoto(
  id: string,
): Promise<ArchivePhoto | null> {
  if (!photoIdSchema.safeParse(id).success) return null;

  return findPhotoById(id);
}

export async function updatePhotoDetails(id: string, details: PhotoDetails) {
  return updatePhotoById(id, details);
}

export async function setPhotoPublished(id: string, isPublished: boolean) {
  return updatePhotoById(id, { isPublished });
}
