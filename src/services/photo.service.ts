import "server-only";

import {
  findPhotoById,
  findPhotos,
  updatePhotoById,
} from "@/repositories/photo.repository";
import { photoIdSchema } from "@/schemas/photo.schema";
import {
  copyPhotoToPublic,
  createPreviewUrl,
  removePhotoFromPublic,
} from "@/services/storage.service";
import type { ArchivePhoto, PhotoDetails } from "@/types/photo";

export async function getArchiveSummary() {
  const photos = await findPhotos();
  const published = photos.filter((photo) => photo.isPublished).length;

  return {
    total: photos.length,
    published,
    drafts: photos.length - published,
  };
}

export async function getArchivePhotos() {
  const photos = await findPhotos();

  return Promise.all(
    photos.map(async (photo) => ({
      ...photo,
      previewUrl: await createPreviewUrl(photo.storageKey),
    })),
  );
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
  const photo = await getArchivePhoto(id);

  if (!photo) return null;

  return isPublished ? publish(photo) : unpublish(photo);
}

async function publish(photo: ArchivePhoto) {
  await copyPhotoToPublic(photo.storageKey);

  try {
    const updated = await updatePhotoById(photo.id, { isPublished: true });

    if (!updated) throw new Error("Unable to publish photo.");

    return updated;
  } catch (error) {
    if (!photo.isPublished) await removePhotoFromPublic(photo.storageKey);

    throw error;
  }
}

async function unpublish(photo: ArchivePhoto) {
  const updated = await updatePhotoById(photo.id, { isPublished: false });

  if (!updated) throw new Error("Unable to unpublish photo.");

  try {
    await removePhotoFromPublic(photo.storageKey);
  } catch (error) {
    if (photo.isPublished) {
      await updatePhotoById(photo.id, { isPublished: true });
    }

    throw error;
  }

  return updated;
}
