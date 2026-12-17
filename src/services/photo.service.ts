import "server-only";

import {
  deletePhotoById,
  findPhotoById,
  findPhotos,
  findPhotoTags,
  findPublishedPhotos,
  savePhotoPositions,
  updatePhotoById,
} from "@/repositories/photo.repository";
import { photoIdSchema } from "@/schemas/photo.schema";
import {
  copyPhotoToPublic,
  createPreviewUrl,
  createPublicUrl,
  deletePhotoFile,
  deleteUpload,
  removePhotoFromPublic,
} from "@/services/storage.service";
import type {
  AdminPhoto,
  ArchivePhoto,
  Photo,
  PhotoDetails,
} from "@/types/photo";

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
      tags: photo.tags,
      details: {
        alt: photo.alt,
        description: photo.description,
        camera: photo.camera,
        film: photo.film,
        location: photo.location,
        takenYear: photo.takenYear,
        takenMonth: photo.takenMonth,
        tags: photo.tags,
      },
    })),
  );
}

export async function getPublishedPhotos(): Promise<Photo[]> {
  const photos = await findPublishedPhotos();

  return photos.map((photo, index) => {
    const id = String(index + 1).padStart(2, "0");

    return {
      id,
      src: createPublicUrl(photo.storageKey),
      alt: photo.alt || `Photograph ${id}`,
      width: photo.width,
      height: photo.height,
      year: photo.takenYear ?? undefined,
      location: photo.location ?? undefined,
      camera: photo.camera ?? undefined,
      film: photo.film ?? undefined,
      tags: photo.tags,
    };
  });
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

const simultaneousChanges = 5;

async function changeEach(
  ids: string[],
  change: (id: string) => Promise<unknown>,
) {
  const queue = [...new Set(ids)];
  const failedIds: string[] = [];

  async function work() {
    for (let id = queue.shift(); id; id = queue.shift()) {
      try {
        await change(id);
      } catch (error) {
        failedIds.push(id);
        console.error(
          "Unable to change photo:",
          error instanceof Error
            ? `${error.name} / ${error.message}`
            : "unknown",
        );
      }
    }
  }

  await Promise.all(Array.from({ length: simultaneousChanges }, work));

  return failedIds;
}

export async function reorderPhotos(ids: string[]) {
  const photos = await findPhotos();
  const photosById = new Map(photos.map((photo) => [photo.id, photo]));
  const ordered = [...new Set(ids)].flatMap((id) => photosById.get(id) ?? []);

  if (ordered.length !== photos.length || ids.length !== photos.length) {
    return false;
  }

  const moved = ordered
    .map((photo, index) => ({ photo, position: index + 1 }))
    .filter(({ photo, position }) => photo.position !== position)
    .map(({ photo, position }) => ({ ...photo, position }));

  if (moved.length > 0) await savePhotoPositions(moved);

  return true;
}

export async function setPhotosPublished(ids: string[], isPublished: boolean) {
  return changeEach(ids, (id) => setPhotoPublished(id, isPublished));
}

export async function deletePhotos(ids: string[]) {
  return changeEach(ids, deletePhoto);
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

async function savePublished(id: string, isPublished: boolean) {
  try {
    const updated = await updatePhotoById(id, { isPublished });

    if (!updated) throw new Error("The photo row was not updated.");

    return updated;
  } catch (error) {
    const current = await findPhotoById(id).catch(() => null);

    if (current?.isPublished === isPublished) return current;

    throw error;
  }
}

async function publish(photo: ArchivePhoto) {
  await copyPhotoToPublic(photo.storageKey);

  try {
    return await savePublished(photo.id, true);
  } catch (error) {
    if (!photo.isPublished) await removePhotoFromPublic(photo.storageKey);

    throw error;
  }
}

async function unpublish(photo: ArchivePhoto) {
  const updated = await savePublished(photo.id, false);

  try {
    await removePhotoFromPublic(photo.storageKey);
  } catch (error) {
    if (photo.isPublished) await savePublished(photo.id, true);

    throw error;
  }

  return updated;
}

export async function getArchiveTags(): Promise<string[]> {
  return findPhotoTags();
}
