import "server-only";

import {
  deletePhotoById,
  findPhotoById,
  findPhotos,
  updatePhotoById,
} from "@/repositories/photo.repository";
import { photoIdSchema } from "@/schemas/photo.schema";
import {
  copyPhotoToPublic,
  createPreviewUrl,
  deletePhotoFile,
  deleteUpload,
  removePhotoFromPublic,
} from "@/services/storage.service";
import type { AdminPhoto, ArchivePhoto, PhotoDetails } from "@/types/photo";

export async function getArchiveSummary() {
  const photos = await findPhotos();
  const published = photos.filter((photo) => photo.isPublished).length;

  return {
    total: photos.length,
    published,
    drafts: photos.length - published,
  };
}

export async function getArchivePhotos(): Promise<AdminPhoto[]> {
  const photos = await findPhotos();

  return Promise.all(
    photos.map(async (photo) => ({
      id: photo.id,
      src: await createPreviewUrl(photo.storageKey),
      alt: photo.alt || "Photograph without alternative text",
      width: photo.width,
      height: photo.height,
      year: photo.takenYear ?? undefined,
      location: photo.location ?? undefined,
      camera: photo.camera ?? undefined,
      film: photo.film ?? undefined,
      isPublished: photo.isPublished,
      sizeBytes: photo.sizeBytes,
      format: photo.storageKey.split(".").at(-1) ?? "",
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

export async function deletePhoto(id: string) {
  const photo = await findPhotoById(id);

  if (!photo) return;

  if (photo.isPublished) await unpublish(photo);
  else await removePhotoFromPublic(photo.storageKey);

  await Promise.all([deletePhotoFile(photo.storageKey), deleteUpload(id)]);

  if (!(await deletePhotoById(id)) && (await findPhotoById(id))) {
    throw new Error("The photo row was not deleted.");
  }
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
